#!/usr/bin/env python3
"""Live-check all nine language versions of each changed Meridian chapter."""
from concurrent.futures import ThreadPoolExecutor, as_completed
from html.parser import HTMLParser
import argparse
import re
import subprocess
import sys
import time

import requests

SITE = "https://zombcash.github.io/"
LANGUAGES = [
    ("en", ""),
    ("ru", "ru/"),
    ("de", "de/"),
    ("fr", "fr/"),
    ("it", "it/"),
    ("ja", "ja/"),
    ("zh-CN", "zh-CN/"),
    ("tr", "tr/"),
    ("hi", "hi/"),
]
HEADERS = {"User-Agent": "ZombieCash-Meridian-Live-Audit/1.0"}


class ChapterParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.lang = None
        self.canonicals = []
        self.alternates = []
        self.hrefs = []
        self.article_depth = 0
        self.paragraphs = 0
        self.h1_count = 0
        self.title_depth = 0
        self.title = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        tag = tag.lower()
        if tag == "html":
            self.lang = attrs.get("lang")
        if tag == "link":
            rel = (attrs.get("rel") or "").lower().split()
            if "canonical" in rel and attrs.get("href"):
                self.canonicals.append(attrs["href"])
            if "alternate" in rel and attrs.get("hreflang") and attrs.get("href"):
                self.alternates.append((attrs["hreflang"], attrs["href"]))
        if tag == "article":
            self.article_depth += 1
        if tag == "h1":
            self.h1_count += 1
        if tag == "a" and attrs.get("href"):
            self.hrefs.append(attrs["href"])
        if self.article_depth and tag == "p":
            self.paragraphs += 1
        if tag == "title":
            self.title_depth += 1

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag == "article" and self.article_depth:
            self.article_depth -= 1
        if tag == "title" and self.title_depth:
            self.title_depth -= 1

    def handle_data(self, data):
        if self.title_depth:
            self.title.append(data)


def changed_chapters(sha):
    parent = subprocess.check_output(
        ["git", "rev-parse", f"{sha}^"], text=True
    ).strip()
    paths = subprocess.check_output(
        ["git", "diff", "--name-only", parent, sha], text=True
    ).splitlines()
    chapters = set()
    for path in paths:
        match = re.search(r"(?:^|/)the-meridian-of-ash-chapter-(\d{2})\.html$", path)
        if match:
            chapters.add(int(match.group(1)))
    return sorted(chapters)


def parse_requested(value):
    if not value.strip():
        return []
    chapters = set()
    for part in value.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            start, end = (int(x) for x in part.split("-", 1))
            chapters.update(range(start, end + 1))
        else:
            chapters.add(int(part))
    if any(n < 1 or n > 46 for n in chapters):
        raise ValueError("Chapter numbers must be between 01 and 46")
    return sorted(chapters)


def check_page(chapter, language, prefix):
    path = f"{prefix}the-meridian-of-ash-chapter-{chapter:02d}.html"
    url = SITE + path
    english_url = SITE + f"the-meridian-of-ash-chapter-{chapter:02d}.html"
    if language == "en":
        # English chapter drafts advertise only their self and x-default alternates.
        expected_alternates = {("en", english_url), ("x-default", english_url)}
    else:
        expected_alternates = {
            (code, SITE + f"{folder}the-meridian-of-ash-chapter-{chapter:02d}.html")
            for code, folder in LANGUAGES
        }
        expected_alternates.add(("x-default", english_url))
    last_error = None

    for attempt in range(3):
        try:
            response = requests.get(
                url, timeout=25, headers=HEADERS, allow_redirects=False
            )
            if response.status_code != 200:
                last_error = f"HTTP {response.status_code}"
                time.sleep(1 + attempt)
                continue
            if "text/html" not in response.headers.get("content-type", "").lower():
                return {"url": url, "ok": False, "error": "response is not text/html"}

            parser = ChapterParser()
            parser.feed(response.text)
            issues = []
            if parser.lang != language:
                issues.append(f"html lang={parser.lang!r}, expected {language!r}")
            if parser.canonicals != [url]:
                issues.append(f"canonical mismatch: {parser.canonicals}")
            actual = set(parser.alternates)
            if len(parser.alternates) != len(actual):
                issues.append("duplicate hreflang entries")
            if actual != expected_alternates:
                missing = sorted(expected_alternates - actual)
                extra = sorted(actual - expected_alternates)
                issues.append(f"hreflang mismatch: missing={missing[:3]}, extra={extra[:3]}")
            if parser.paragraphs < 20 or parser.h1_count < 1:
                issues.append(f"article structure incomplete: h1={parser.h1_count}, p={parser.paragraphs}")
            if chapter > 1:
                previous = f"chapter-{chapter - 1:02d}.html"
                if not any(previous in href for href in parser.hrefs):
                    issues.append(f"previous-chapter link missing: {previous}")
            if chapter < 46:
                following = f"chapter-{chapter + 1:02d}.html"
                if not any(following in href for href in parser.hrefs):
                    issues.append(f"next-chapter link missing: {following}")
            return {
                "url": url,
                "ok": not issues,
                "error": "; ".join(issues) if issues else None,
                "paragraphs": parser.paragraphs,
                "hreflang": len(parser.alternates),
                "title": "".join(parser.title).strip(),
            }
        except requests.RequestException as exc:
            last_error = f"{type(exc).__name__}: {exc}"
            time.sleep(1 + attempt)
    return {"url": url, "ok": False, "error": last_error or "no response"}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--sha", required=True)
    parser.add_argument("--chapters", default="")
    args = parser.parse_args()

    chapters = sorted(set(parse_requested(args.chapters)) | set(changed_chapters(args.sha)))
    if not chapters:
        print("No Meridian chapter HTML files changed in this commit; nothing to validate.")
        return 0

    targets = [
        (chapter, language, prefix)
        for chapter in chapters
        for language, prefix in LANGUAGES
    ]
    print(f"Checking {len(targets)} live chapter URLs for chapters: {chapters}")
    failures = []
    with ThreadPoolExecutor(max_workers=12) as pool:
        futures = [
            pool.submit(check_page, chapter, language, prefix)
            for chapter, language, prefix in targets
        ]
        for future in as_completed(futures):
            result = future.result()
            print(("PASS " if result["ok"] else "FAIL ") + result["url"])
            if not result["ok"]:
                failures.append(result)
    print(f"Validated {len(targets) - len(failures)}/{len(targets)} chapter URLs.")
    if failures:
        for failure in failures:
            print(failure)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
