/* ZombieCash shared navigation — one source of truth for every public page.
 * Keep page-specific styling below the header; header layout is owned here.
 */
(() => {
  'use strict';
  /* Anonymous site-wide presence heartbeat. This shared file runs on every public page. */
  try { (() => {
    // The arcade game embeds index.html in an iframe; do not count that embedded document as a separate visit.
    if (new URLSearchParams(location.search).get('arcadeSnake') === '1') return;
    const api = 'https://zombcash-bot.fadehost.app/api/visits';
    const key = 'zombcash_site_visitor_v1';
    const validVisitor = value => /^[a-f0-9-]{16,80}$/.test(value);
    const makeVisitorId = () => {
      try {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
          return window.crypto.randomUUID().toLowerCase();
        }
      } catch (_) {}
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
      }).toLowerCase();
    };
    let visitor = '';
    try { visitor = localStorage.getItem(key) || ''; } catch (_) {}
    if (!validVisitor(visitor)) {
      visitor = makeVisitorId();
      // Persistence is best-effort. If storage is blocked, keep a valid ID for
      // this page session so the API does not reject the visitor heartbeat.
      try { localStorage.setItem(key, visitor); } catch (_) {}
    }
    const heartbeat = () => {
      if (document.visibilityState === 'hidden') return;
      fetch(api, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({visitor}), keepalive:true}).catch(() => {});
    };
    heartbeat();
    setInterval(heartbeat, 20000);
    document.addEventListener('visibilitychange', heartbeat);
  })(); } catch (error) { console.warn('[ZombieCash] Optional presence heartbeat skipped:', error); }


  // ZombieCash GA4: centralized measurement tag for pages loading shared-nav.js.
  try {
  // Keep the measurement ID in one place to avoid duplicate tags across HTML pages.
  if (location.hostname === 'zombcash.github.io' && new URLSearchParams(location.search).get('arcadeSnake') !== '1' && !window.__zombcashGa4Loaded) {
    window.__zombcashGa4Loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', 'G-2FZH07QTR7');

    const loadGaScript = () => {
      if (document.querySelector('script[src*="googletagmanager.com/gtag/js?id=G-2FZH07QTR7"]')) return;
      const gaScript = document.createElement('script');
      gaScript.async = true;
      gaScript.fetchPriority = 'low';
      gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-2FZH07QTR7';
      document.head.appendChild(gaScript);
    };
    const scheduleGaScript = () => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(loadGaScript, {timeout:2500});
      else window.setTimeout(loadGaScript, 1500);
    };
    if (document.readyState === 'complete') scheduleGaScript();
    else window.addEventListener('load', scheduleGaScript, {once:true});
  }
  } catch (error) { console.warn('[ZombieCash] Optional analytics initialization skipped:', error); }
  const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const isHome = file === 'index.html';
  const isGermanPage = location.pathname === '/de/' || location.pathname.startsWith('/de/');
  if (!isHome) document.body.classList.add('zsh-inner-page');
  // All shared navigation destinations are rooted at the site root. Relative links
  // incorrectly sent visitors from /ru/, /de/, etc. to nonexistent translated copies.
  const home = '/';
  const labels = [
    ['HOME', '/', 'home'],
    ['FIELD MANUAL', '/survivor-field-manual.html', 'manual'],
    ['WHITEPAPER', '/whitepaper.html', 'whitepaper'],
    ['MARKET DATA', '/zombcash-market-data.html', 'market-data'],
    ['TRANSMISSION', '/outbreak-transmission.html', 'transmission'],
    ['CREW VOTE', '/crew-vote.html', 'vote'],
    ['SURVIVOR HUB', '/survivor-hub.html', 'hub'],
    ['ARCADE', '/arcade.html', 'arcade'],
    ['ZOMBIE GALLERY', '/gallery.html', 'gallery'],
    ['ZOMBIE MAKER', '/zombie-maker.html', 'maker'],
    ['LOTTERY', '/roulette.html', 'lottery'],
    ['BUY $ZOMBCASH', '/buy-zombcash.html', 'buy']
  ];
  // Reuse only a page-level shell header. Descendant headers may belong to article content
  // (for example, article breadcrumbs and their language links) and must remain untouched.
  // Support the legacy top-level wrappers used by older page templates without selecting
  // headers nested inside .article, article, or main content.
  // Do not mistake a semantic article header inside <main class="wrap"> for the
  // global site header. Market Data and other content pages use this exact layout.
  let header = document.querySelector(
    'body > header:not(.hero):not(.site-crumb), body > .wrap:not(main) > header:not(.hero):not(.site-crumb), body > .container:not(main) > header:not(.hero):not(.site-crumb), body > .page-wrap:not(main) > header:not(.hero):not(.site-crumb)'
  );
  if (!header) {
    header = document.createElement('header');
    document.body.insertBefore(header, document.body.firstChild);
  }

  // Legacy pages often wrap their header in a centered .wrap (for example,
  // Outbreak Transmission uses a 1000px content wrapper). Move the shared
  // header to the body so it can span the viewport consistently on every page.
  if (header.parentElement !== document.body) {
    document.body.insertBefore(header, document.body.firstChild);
  }

  // Preserve the Survivor Hub's working Telegram login control before rebuilding its common shell.
  const loginButton = file === 'survivor-hub.html'
    ? header.querySelector('button[data-i18n="login"], button.top-cta')
    : null;
  const supportedLocales = ['de','fr','it','ja','zh-CN','ru','tr','hi'];
  const supportedLocaleSet = new Set(['de','fr','it','ja','zh-CN','ru','tr','hi']);
  // These pages actually have a translated HTML file in the language manifest.
  // For other destinations preserve the active locale with ?lang= rather than
  // constructing a path to a file that may not exist.
  const localizedPagesByLocale = {
    de: new Set(["about.html","memecoin-promotion-platforms-comparison.html","avoid-fake-token-websites-wallet-scams.html","buy-zombcash.html","check-liquidity-holder-distribution-solana.html","how-to-research-solana-meme-coins.html","index.html","outbreak-transmission.html","solana-memecoin-research-guide.html","survivor-field-manual.html","transmission-last-backup-ai-apocalypse.html","transmission-memecoin-graveyard.html","transmission-memecoin-knowledge-business.html","transmission-rug-pull-check.html","transmission-solana-memecoin-warning-signs.html","transmission-trump-family-memecoins.html","transmission-wallet-security-red-flags.html","transmission-zombie-fiction-rpg-guide.html","zombcash-buying-guide.html","whitepaper.html","gallery.html","zombcash-market-data.html","transmission-liquidity-is-not-market-cap.html","corporate-espionage-honey-trap.html","the-city-went-quiet-raven-outbreak.html","survivor-hub.html","roulette.html","solana-token-safety-checklist.html","the-meridian-of-ash.html","the-meridian-of-ash-prologue.html","the-meridian-of-ash-chapter-01.html","the-meridian-of-ash-chapter-02.html","the-meridian-of-ash-chapter-03.html","the-meridian-of-ash-chapter-04.html","the-meridian-of-ash-chapter-05.html","the-meridian-of-ash-chapter-06.html","the-meridian-of-ash-chapter-07.html","the-meridian-of-ash-chapter-08.html","the-meridian-of-ash-chapter-09.html","the-meridian-of-ash-chapter-10.html","the-meridian-of-ash-chapter-11.html","the-meridian-of-ash-chapter-12.html","the-meridian-of-ash-chapter-13.html","the-meridian-of-ash-chapter-14.html","the-meridian-of-ash-chapter-15.html","the-meridian-of-ash-chapter-16.html","the-meridian-of-ash-chapter-17.html","the-meridian-of-ash-chapter-18.html","the-meridian-of-ash-chapter-19.html","the-meridian-of-ash-chapter-20.html","the-meridian-of-ash-chapter-21.html","the-meridian-of-ash-chapter-22.html","the-meridian-of-ash-chapter-23.html","the-meridian-of-ash-chapter-24.html","the-meridian-of-ash-chapter-25.html","the-meridian-of-ash-chapter-26.html","the-meridian-of-ash-chapter-27.html","the-meridian-of-ash-chapter-28.html","the-meridian-of-ash-chapter-29.html","the-meridian-of-ash-chapter-30.html","the-meridian-of-ash-chapter-31.html","the-meridian-of-ash-chapter-32.html","the-meridian-of-ash-chapter-33.html","the-meridian-of-ash-chapter-34.html","the-meridian-of-ash-chapter-35.html","the-meridian-of-ash-chapter-36.html","the-meridian-of-ash-chapter-37.html","the-meridian-of-ash-chapter-38.html","the-meridian-of-ash-chapter-39.html","the-meridian-of-ash-chapter-40.html","the-meridian-of-ash-chapter-41.html","the-meridian-of-ash-chapter-42.html","the-meridian-of-ash-chapter-43.html","the-meridian-of-ash-chapter-44.html","the-meridian-of-ash-chapter-45.html","the-meridian-of-ash-chapter-46.html","world-liberty-financial-wlfi-research.html"]),
    fr: new Set(["about.html","memecoin-promotion-platforms-comparison.html","avoid-fake-token-websites-wallet-scams.html","buy-zombcash.html","check-liquidity-holder-distribution-solana.html","how-to-research-solana-meme-coins.html","index.html","outbreak-transmission.html","solana-memecoin-research-guide.html","survivor-field-manual.html","transmission-last-backup-ai-apocalypse.html","transmission-memecoin-graveyard.html","transmission-memecoin-knowledge-business.html","transmission-rug-pull-check.html","transmission-solana-memecoin-warning-signs.html","transmission-trump-family-memecoins.html","transmission-wallet-security-red-flags.html","transmission-zombie-fiction-rpg-guide.html","zombcash-buying-guide.html","whitepaper.html","gallery.html","zombcash-market-data.html","transmission-liquidity-is-not-market-cap.html","corporate-espionage-honey-trap.html","the-city-went-quiet-raven-outbreak.html","survivor-hub.html","roulette.html","solana-token-safety-checklist.html","the-meridian-of-ash.html","the-meridian-of-ash-prologue.html","the-meridian-of-ash-chapter-01.html","the-meridian-of-ash-chapter-02.html","the-meridian-of-ash-chapter-03.html","the-meridian-of-ash-chapter-04.html","the-meridian-of-ash-chapter-05.html","the-meridian-of-ash-chapter-06.html","the-meridian-of-ash-chapter-07.html","the-meridian-of-ash-chapter-08.html","the-meridian-of-ash-chapter-09.html","the-meridian-of-ash-chapter-10.html","the-meridian-of-ash-chapter-11.html","the-meridian-of-ash-chapter-12.html","the-meridian-of-ash-chapter-13.html","the-meridian-of-ash-chapter-14.html","the-meridian-of-ash-chapter-15.html","the-meridian-of-ash-chapter-16.html","the-meridian-of-ash-chapter-17.html","the-meridian-of-ash-chapter-18.html","the-meridian-of-ash-chapter-19.html","the-meridian-of-ash-chapter-20.html","the-meridian-of-ash-chapter-21.html","the-meridian-of-ash-chapter-22.html","the-meridian-of-ash-chapter-23.html","the-meridian-of-ash-chapter-24.html","the-meridian-of-ash-chapter-25.html","the-meridian-of-ash-chapter-26.html","the-meridian-of-ash-chapter-27.html","the-meridian-of-ash-chapter-28.html","the-meridian-of-ash-chapter-29.html","the-meridian-of-ash-chapter-30.html","the-meridian-of-ash-chapter-31.html","the-meridian-of-ash-chapter-32.html","the-meridian-of-ash-chapter-33.html","the-meridian-of-ash-chapter-34.html","the-meridian-of-ash-chapter-35.html","the-meridian-of-ash-chapter-36.html","the-meridian-of-ash-chapter-37.html","the-meridian-of-ash-chapter-38.html","the-meridian-of-ash-chapter-39.html","the-meridian-of-ash-chapter-40.html","the-meridian-of-ash-chapter-41.html","the-meridian-of-ash-chapter-42.html","the-meridian-of-ash-chapter-43.html","the-meridian-of-ash-chapter-44.html","the-meridian-of-ash-chapter-45.html","the-meridian-of-ash-chapter-46.html","world-liberty-financial-wlfi-research.html"]),
    it: new Set(["about.html","memecoin-promotion-platforms-comparison.html","buy-zombcash.html","index.html","outbreak-transmission.html","solana-memecoin-research-guide.html","survivor-field-manual.html","transmission-last-backup-ai-apocalypse.html","transmission-memecoin-graveyard.html","transmission-memecoin-knowledge-business.html","transmission-rug-pull-check.html","transmission-solana-memecoin-warning-signs.html","transmission-trump-family-memecoins.html","transmission-wallet-security-red-flags.html","transmission-zombie-fiction-rpg-guide.html","zombcash-buying-guide.html","whitepaper.html","gallery.html","zombcash-market-data.html","transmission-liquidity-is-not-market-cap.html","corporate-espionage-honey-trap.html","the-city-went-quiet-raven-outbreak.html","survivor-hub.html","roulette.html","how-to-research-solana-meme-coins.html","solana-token-safety-checklist.html","check-liquidity-holder-distribution-solana.html","avoid-fake-token-websites-wallet-scams.html","the-meridian-of-ash.html","the-meridian-of-ash-prologue.html","the-meridian-of-ash-chapter-01.html","the-meridian-of-ash-chapter-02.html","the-meridian-of-ash-chapter-03.html","the-meridian-of-ash-chapter-04.html","the-meridian-of-ash-chapter-05.html","the-meridian-of-ash-chapter-06.html","the-meridian-of-ash-chapter-07.html","the-meridian-of-ash-chapter-08.html","the-meridian-of-ash-chapter-09.html","the-meridian-of-ash-chapter-10.html","the-meridian-of-ash-chapter-11.html","the-meridian-of-ash-chapter-12.html","the-meridian-of-ash-chapter-13.html","the-meridian-of-ash-chapter-14.html","the-meridian-of-ash-chapter-15.html","the-meridian-of-ash-chapter-16.html","the-meridian-of-ash-chapter-17.html","the-meridian-of-ash-chapter-18.html","the-meridian-of-ash-chapter-19.html","the-meridian-of-ash-chapter-20.html","the-meridian-of-ash-chapter-21.html","the-meridian-of-ash-chapter-22.html","the-meridian-of-ash-chapter-23.html","the-meridian-of-ash-chapter-24.html","the-meridian-of-ash-chapter-25.html","the-meridian-of-ash-chapter-26.html","the-meridian-of-ash-chapter-27.html","the-meridian-of-ash-chapter-28.html","the-meridian-of-ash-chapter-29.html","the-meridian-of-ash-chapter-30.html","the-meridian-of-ash-chapter-31.html","the-meridian-of-ash-chapter-32.html","the-meridian-of-ash-chapter-33.html","the-meridian-of-ash-chapter-34.html","the-meridian-of-ash-chapter-35.html","the-meridian-of-ash-chapter-36.html","the-meridian-of-ash-chapter-37.html","the-meridian-of-ash-chapter-38.html","the-meridian-of-ash-chapter-39.html","the-meridian-of-ash-chapter-40.html","the-meridian-of-ash-chapter-41.html","the-meridian-of-ash-chapter-42.html","the-meridian-of-ash-chapter-43.html","the-meridian-of-ash-chapter-44.html","the-meridian-of-ash-chapter-45.html","the-meridian-of-ash-chapter-46.html","world-liberty-financial-wlfi-research.html"]),
    ja: new Set(["about.html","memecoin-promotion-platforms-comparison.html","buy-zombcash.html","index.html","outbreak-transmission.html","solana-memecoin-research-guide.html","survivor-field-manual.html","transmission-last-backup-ai-apocalypse.html","transmission-memecoin-graveyard.html","transmission-memecoin-knowledge-business.html","transmission-rug-pull-check.html","transmission-solana-memecoin-warning-signs.html","transmission-trump-family-memecoins.html","transmission-wallet-security-red-flags.html","transmission-zombie-fiction-rpg-guide.html","zombcash-buying-guide.html","whitepaper.html","gallery.html","zombcash-market-data.html","transmission-liquidity-is-not-market-cap.html","corporate-espionage-honey-trap.html","the-city-went-quiet-raven-outbreak.html","survivor-hub.html","roulette.html","how-to-research-solana-meme-coins.html","solana-token-safety-checklist.html","check-liquidity-holder-distribution-solana.html","avoid-fake-token-websites-wallet-scams.html","the-meridian-of-ash.html","the-meridian-of-ash-prologue.html","the-meridian-of-ash-chapter-01.html","the-meridian-of-ash-chapter-02.html","the-meridian-of-ash-chapter-03.html","the-meridian-of-ash-chapter-04.html","the-meridian-of-ash-chapter-05.html","the-meridian-of-ash-chapter-06.html","the-meridian-of-ash-chapter-07.html","the-meridian-of-ash-chapter-08.html","the-meridian-of-ash-chapter-09.html","the-meridian-of-ash-chapter-10.html","the-meridian-of-ash-chapter-11.html","the-meridian-of-ash-chapter-12.html","the-meridian-of-ash-chapter-13.html","the-meridian-of-ash-chapter-14.html","the-meridian-of-ash-chapter-15.html","the-meridian-of-ash-chapter-16.html","the-meridian-of-ash-chapter-17.html","the-meridian-of-ash-chapter-18.html","the-meridian-of-ash-chapter-19.html","the-meridian-of-ash-chapter-20.html","the-meridian-of-ash-chapter-21.html","the-meridian-of-ash-chapter-22.html","the-meridian-of-ash-chapter-23.html","the-meridian-of-ash-chapter-24.html","the-meridian-of-ash-chapter-25.html","the-meridian-of-ash-chapter-26.html","the-meridian-of-ash-chapter-27.html","the-meridian-of-ash-chapter-28.html","the-meridian-of-ash-chapter-29.html","the-meridian-of-ash-chapter-30.html","the-meridian-of-ash-chapter-31.html","the-meridian-of-ash-chapter-32.html","the-meridian-of-ash-chapter-33.html","the-meridian-of-ash-chapter-34.html","the-meridian-of-ash-chapter-35.html","the-meridian-of-ash-chapter-36.html","the-meridian-of-ash-chapter-37.html","the-meridian-of-ash-chapter-38.html","the-meridian-of-ash-chapter-39.html","the-meridian-of-ash-chapter-40.html","the-meridian-of-ash-chapter-41.html","the-meridian-of-ash-chapter-42.html","the-meridian-of-ash-chapter-43.html","the-meridian-of-ash-chapter-44.html","the-meridian-of-ash-chapter-45.html","the-meridian-of-ash-chapter-46.html","world-liberty-financial-wlfi-research.html"]),
    'zh-CN': new Set(["about.html","memecoin-promotion-platforms-comparison.html","buy-zombcash.html","index.html","outbreak-transmission.html","solana-memecoin-research-guide.html","survivor-field-manual.html","transmission-last-backup-ai-apocalypse.html","transmission-memecoin-graveyard.html","transmission-memecoin-knowledge-business.html","transmission-rug-pull-check.html","transmission-solana-memecoin-warning-signs.html","transmission-trump-family-memecoins.html","transmission-wallet-security-red-flags.html","transmission-zombie-fiction-rpg-guide.html","zombcash-buying-guide.html","whitepaper.html","gallery.html","zombcash-market-data.html","transmission-liquidity-is-not-market-cap.html","corporate-espionage-honey-trap.html","the-city-went-quiet-raven-outbreak.html","survivor-hub.html","roulette.html","how-to-research-solana-meme-coins.html","solana-token-safety-checklist.html","check-liquidity-holder-distribution-solana.html","avoid-fake-token-websites-wallet-scams.html","the-meridian-of-ash.html","the-meridian-of-ash-prologue.html","the-meridian-of-ash-chapter-01.html","the-meridian-of-ash-chapter-02.html","the-meridian-of-ash-chapter-03.html","the-meridian-of-ash-chapter-04.html","the-meridian-of-ash-chapter-05.html","the-meridian-of-ash-chapter-06.html","the-meridian-of-ash-chapter-07.html","the-meridian-of-ash-chapter-08.html","the-meridian-of-ash-chapter-09.html","the-meridian-of-ash-chapter-10.html","the-meridian-of-ash-chapter-11.html","the-meridian-of-ash-chapter-12.html","the-meridian-of-ash-chapter-13.html","the-meridian-of-ash-chapter-14.html","the-meridian-of-ash-chapter-15.html","the-meridian-of-ash-chapter-16.html","the-meridian-of-ash-chapter-17.html","the-meridian-of-ash-chapter-18.html","the-meridian-of-ash-chapter-19.html","the-meridian-of-ash-chapter-20.html","the-meridian-of-ash-chapter-21.html","the-meridian-of-ash-chapter-22.html","the-meridian-of-ash-chapter-23.html","the-meridian-of-ash-chapter-24.html","the-meridian-of-ash-chapter-25.html","the-meridian-of-ash-chapter-26.html","the-meridian-of-ash-chapter-27.html","the-meridian-of-ash-chapter-28.html","the-meridian-of-ash-chapter-29.html","the-meridian-of-ash-chapter-30.html","the-meridian-of-ash-chapter-31.html","the-meridian-of-ash-chapter-32.html","the-meridian-of-ash-chapter-33.html","the-meridian-of-ash-chapter-34.html","the-meridian-of-ash-chapter-35.html","the-meridian-of-ash-chapter-36.html","the-meridian-of-ash-chapter-37.html","the-meridian-of-ash-chapter-38.html","the-meridian-of-ash-chapter-39.html","the-meridian-of-ash-chapter-40.html","the-meridian-of-ash-chapter-41.html","the-meridian-of-ash-chapter-42.html","the-meridian-of-ash-chapter-43.html","the-meridian-of-ash-chapter-44.html","the-meridian-of-ash-chapter-45.html","the-meridian-of-ash-chapter-46.html","world-liberty-financial-wlfi-research.html"]),
    ru: new Set(["about.html","memecoin-promotion-platforms-comparison.html","avoid-fake-token-websites-wallet-scams.html","buy-zombcash.html","check-liquidity-holder-distribution-solana.html","how-to-research-solana-meme-coins.html","index.html","outbreak-transmission.html","solana-memecoin-research-guide.html","solana-token-safety-checklist.html","survivor-field-manual.html","transmission-last-backup-ai-apocalypse.html","transmission-memecoin-graveyard.html","transmission-memecoin-knowledge-business.html","transmission-rug-pull-check.html","transmission-solana-memecoin-warning-signs.html","transmission-trump-family-memecoins.html","transmission-wallet-security-red-flags.html","transmission-zombie-fiction-rpg-guide.html","zombcash-buying-guide.html","whitepaper.html","gallery.html","zombcash-market-data.html","transmission-liquidity-is-not-market-cap.html","corporate-espionage-honey-trap.html","the-city-went-quiet-raven-outbreak.html","survivor-hub.html","roulette.html","the-meridian-of-ash.html","the-meridian-of-ash-prologue.html","the-meridian-of-ash-chapter-01.html","the-meridian-of-ash-chapter-02.html","the-meridian-of-ash-chapter-03.html","the-meridian-of-ash-chapter-04.html","the-meridian-of-ash-chapter-05.html","the-meridian-of-ash-chapter-06.html","the-meridian-of-ash-chapter-07.html","the-meridian-of-ash-chapter-08.html","the-meridian-of-ash-chapter-09.html","the-meridian-of-ash-chapter-10.html","the-meridian-of-ash-chapter-11.html","the-meridian-of-ash-chapter-12.html","the-meridian-of-ash-chapter-13.html","the-meridian-of-ash-chapter-14.html","the-meridian-of-ash-chapter-15.html","the-meridian-of-ash-chapter-16.html","the-meridian-of-ash-chapter-17.html","the-meridian-of-ash-chapter-18.html","the-meridian-of-ash-chapter-19.html","the-meridian-of-ash-chapter-20.html","the-meridian-of-ash-chapter-21.html","the-meridian-of-ash-chapter-22.html","the-meridian-of-ash-chapter-23.html","the-meridian-of-ash-chapter-24.html","the-meridian-of-ash-chapter-25.html","the-meridian-of-ash-chapter-26.html","the-meridian-of-ash-chapter-27.html","the-meridian-of-ash-chapter-28.html","the-meridian-of-ash-chapter-29.html","the-meridian-of-ash-chapter-30.html","the-meridian-of-ash-chapter-31.html","the-meridian-of-ash-chapter-32.html","the-meridian-of-ash-chapter-33.html","the-meridian-of-ash-chapter-34.html","the-meridian-of-ash-chapter-35.html","the-meridian-of-ash-chapter-36.html","the-meridian-of-ash-chapter-37.html","the-meridian-of-ash-chapter-38.html","the-meridian-of-ash-chapter-39.html","the-meridian-of-ash-chapter-40.html","the-meridian-of-ash-chapter-41.html","the-meridian-of-ash-chapter-42.html","the-meridian-of-ash-chapter-43.html","the-meridian-of-ash-chapter-44.html","the-meridian-of-ash-chapter-45.html","the-meridian-of-ash-chapter-46.html","world-liberty-financial-wlfi-research.html"]),
    tr: new Set(["about.html","memecoin-promotion-platforms-comparison.html","buy-zombcash.html","index.html","outbreak-transmission.html","solana-memecoin-research-guide.html","survivor-field-manual.html","transmission-last-backup-ai-apocalypse.html","transmission-memecoin-graveyard.html","transmission-memecoin-knowledge-business.html","transmission-rug-pull-check.html","transmission-solana-memecoin-warning-signs.html","transmission-trump-family-memecoins.html","transmission-wallet-security-red-flags.html","transmission-zombie-fiction-rpg-guide.html","zombcash-buying-guide.html","whitepaper.html","gallery.html","zombcash-market-data.html","transmission-liquidity-is-not-market-cap.html","corporate-espionage-honey-trap.html","the-city-went-quiet-raven-outbreak.html","survivor-hub.html","roulette.html","how-to-research-solana-meme-coins.html","solana-token-safety-checklist.html","check-liquidity-holder-distribution-solana.html","avoid-fake-token-websites-wallet-scams.html","the-meridian-of-ash.html","the-meridian-of-ash-prologue.html","the-meridian-of-ash-chapter-01.html","the-meridian-of-ash-chapter-02.html","the-meridian-of-ash-chapter-03.html","the-meridian-of-ash-chapter-04.html","the-meridian-of-ash-chapter-05.html","the-meridian-of-ash-chapter-06.html","the-meridian-of-ash-chapter-07.html","the-meridian-of-ash-chapter-08.html","the-meridian-of-ash-chapter-09.html","the-meridian-of-ash-chapter-10.html","the-meridian-of-ash-chapter-11.html","the-meridian-of-ash-chapter-12.html","the-meridian-of-ash-chapter-13.html","the-meridian-of-ash-chapter-14.html","the-meridian-of-ash-chapter-15.html","the-meridian-of-ash-chapter-16.html","the-meridian-of-ash-chapter-17.html","the-meridian-of-ash-chapter-18.html","the-meridian-of-ash-chapter-19.html","the-meridian-of-ash-chapter-20.html","the-meridian-of-ash-chapter-21.html","the-meridian-of-ash-chapter-22.html","the-meridian-of-ash-chapter-23.html","the-meridian-of-ash-chapter-24.html","the-meridian-of-ash-chapter-25.html","the-meridian-of-ash-chapter-26.html","the-meridian-of-ash-chapter-27.html","the-meridian-of-ash-chapter-28.html","the-meridian-of-ash-chapter-29.html","the-meridian-of-ash-chapter-30.html","the-meridian-of-ash-chapter-31.html","the-meridian-of-ash-chapter-32.html","the-meridian-of-ash-chapter-33.html","the-meridian-of-ash-chapter-34.html","the-meridian-of-ash-chapter-35.html","the-meridian-of-ash-chapter-36.html","the-meridian-of-ash-chapter-37.html","the-meridian-of-ash-chapter-38.html","the-meridian-of-ash-chapter-39.html","the-meridian-of-ash-chapter-40.html","the-meridian-of-ash-chapter-41.html","the-meridian-of-ash-chapter-42.html","the-meridian-of-ash-chapter-43.html","the-meridian-of-ash-chapter-44.html","the-meridian-of-ash-chapter-45.html","the-meridian-of-ash-chapter-46.html","world-liberty-financial-wlfi-research.html"]),
    hi: new Set(["about.html","memecoin-promotion-platforms-comparison.html","buy-zombcash.html","index.html","outbreak-transmission.html","solana-memecoin-research-guide.html","survivor-field-manual.html","transmission-last-backup-ai-apocalypse.html","transmission-memecoin-graveyard.html","transmission-memecoin-knowledge-business.html","transmission-rug-pull-check.html","transmission-solana-memecoin-warning-signs.html","transmission-wallet-security-red-flags.html","transmission-zombie-fiction-rpg-guide.html","zombcash-buying-guide.html","transmission-trump-family-memecoins.html","whitepaper.html","gallery.html","zombcash-market-data.html","transmission-liquidity-is-not-market-cap.html","corporate-espionage-honey-trap.html","the-city-went-quiet-raven-outbreak.html","survivor-hub.html","roulette.html","how-to-research-solana-meme-coins.html","solana-token-safety-checklist.html","check-liquidity-holder-distribution-solana.html","avoid-fake-token-websites-wallet-scams.html","the-meridian-of-ash.html","the-meridian-of-ash-prologue.html","the-meridian-of-ash-chapter-01.html","the-meridian-of-ash-chapter-02.html","the-meridian-of-ash-chapter-03.html","the-meridian-of-ash-chapter-04.html","the-meridian-of-ash-chapter-05.html","the-meridian-of-ash-chapter-06.html","the-meridian-of-ash-chapter-07.html","the-meridian-of-ash-chapter-08.html","the-meridian-of-ash-chapter-09.html","the-meridian-of-ash-chapter-10.html","the-meridian-of-ash-chapter-11.html","the-meridian-of-ash-chapter-12.html","the-meridian-of-ash-chapter-13.html","the-meridian-of-ash-chapter-14.html","the-meridian-of-ash-chapter-15.html","the-meridian-of-ash-chapter-16.html","the-meridian-of-ash-chapter-17.html","the-meridian-of-ash-chapter-18.html","the-meridian-of-ash-chapter-19.html","the-meridian-of-ash-chapter-20.html","the-meridian-of-ash-chapter-21.html","the-meridian-of-ash-chapter-22.html","the-meridian-of-ash-chapter-23.html","the-meridian-of-ash-chapter-24.html","the-meridian-of-ash-chapter-25.html","the-meridian-of-ash-chapter-26.html","the-meridian-of-ash-chapter-27.html","the-meridian-of-ash-chapter-28.html","the-meridian-of-ash-chapter-29.html","the-meridian-of-ash-chapter-30.html","the-meridian-of-ash-chapter-31.html","the-meridian-of-ash-chapter-32.html","the-meridian-of-ash-chapter-33.html","the-meridian-of-ash-chapter-34.html","the-meridian-of-ash-chapter-35.html","the-meridian-of-ash-chapter-36.html","the-meridian-of-ash-chapter-37.html","the-meridian-of-ash-chapter-38.html","the-meridian-of-ash-chapter-39.html","the-meridian-of-ash-chapter-40.html","the-meridian-of-ash-chapter-41.html","the-meridian-of-ash-chapter-42.html","the-meridian-of-ash-chapter-43.html","the-meridian-of-ash-chapter-44.html","the-meridian-of-ash-chapter-45.html","the-meridian-of-ash-chapter-46.html","world-liberty-financial-wlfi-research.html"])
  };
  // THE MERIDIAN OF ASH working editions are available in all supported locales.
  const meridianLocalizedFictionFiles = ["the-meridian-of-ash.html", "the-meridian-of-ash-prologue.html", "the-meridian-of-ash-chapter-01.html", "the-meridian-of-ash-chapter-02.html", "the-meridian-of-ash-chapter-03.html", "the-meridian-of-ash-chapter-04.html", "the-meridian-of-ash-chapter-05.html", "the-meridian-of-ash-chapter-06.html", "the-meridian-of-ash-chapter-07.html", "the-meridian-of-ash-chapter-08.html", "the-meridian-of-ash-chapter-09.html", "the-meridian-of-ash-chapter-10.html", "the-meridian-of-ash-chapter-11.html", "the-meridian-of-ash-chapter-12.html", "the-meridian-of-ash-chapter-13.html", "the-meridian-of-ash-chapter-14.html", "the-meridian-of-ash-chapter-15.html", "the-meridian-of-ash-chapter-16.html", "the-meridian-of-ash-chapter-17.html", "the-meridian-of-ash-chapter-18.html", "the-meridian-of-ash-chapter-19.html", "the-meridian-of-ash-chapter-20.html", "the-meridian-of-ash-chapter-21.html", "the-meridian-of-ash-chapter-22.html", "the-meridian-of-ash-chapter-23.html", "the-meridian-of-ash-chapter-24.html", "the-meridian-of-ash-chapter-25.html", "the-meridian-of-ash-chapter-26.html", "the-meridian-of-ash-chapter-27.html", "the-meridian-of-ash-chapter-28.html", "the-meridian-of-ash-chapter-29.html", "the-meridian-of-ash-chapter-30.html", "the-meridian-of-ash-chapter-31.html", "the-meridian-of-ash-chapter-32.html", "the-meridian-of-ash-chapter-33.html", "the-meridian-of-ash-chapter-34.html", "the-meridian-of-ash-chapter-35.html", "the-meridian-of-ash-chapter-36.html", "the-meridian-of-ash-chapter-37.html", "the-meridian-of-ash-chapter-38.html", "the-meridian-of-ash-chapter-39.html", "the-meridian-of-ash-chapter-40.html", "the-meridian-of-ash-chapter-41.html", "the-meridian-of-ash-chapter-42.html", "the-meridian-of-ash-chapter-43.html", "the-meridian-of-ash-chapter-44.html", "the-meridian-of-ash-chapter-45.html", "the-meridian-of-ash-chapter-46.html"];
  Object.values(localizedPagesByLocale).forEach((pages) => meridianLocalizedFictionFiles.forEach((file) => pages.add(file)));
  const target = (href) => {
    const parts = location.pathname.split('/').filter(Boolean);
    const pathLocale = parts.length && supportedLocaleSet.has(parts[0]) ? parts[0] : '';
    const params = new URLSearchParams(location.search);
    const queryLocale = params.get('lang') || '';
    // A recognized locale path takes precedence over ?lang= on mixed URLs such as /de/?lang=fr.
    const locale = pathLocale || (supportedLocaleSet.has(queryLocale) ? queryLocale : 'en');
    const source = new URL(href, location.origin);
    const destinationPath = source.pathname.split('/').filter(Boolean);
    const destinationLocale = destinationPath.length && supportedLocaleSet.has(destinationPath[0]) ? destinationPath[0] : '';
    const key = (destinationPath.slice(destinationLocale ? 1 : 0).pop() || 'index.html').toLowerCase();
    const suffix = source.hash;
    if (locale === 'en') {
      if (destinationLocale) {
        source.pathname = '/' + destinationPath.slice(1).join('/');
        if (!source.pathname || source.pathname === '') source.pathname = '/';
      }
      source.searchParams.delete('lang');
      return source.pathname + source.search + suffix;
    }
    if (localizedPagesByLocale[locale]?.has(key)) {
      const localizedPath = key === 'index.html' ? '/' + locale + '/' : '/' + locale + '/' + key;
      return localizedPath + source.search + suffix;
    }
    source.searchParams.set('lang', locale);
    return source.pathname + source.search + suffix;
  };
  const brandHref = target(isHome ? '/#home' : '/');

  header.classList.add('zombcash-shared-header');
  header.innerHTML =
    '<a class="zsh-brand notranslate" translate="no" href="' + brandHref + '" aria-label="ZOMBIECASH HOME">' +
      '<span class="zsh-mark" aria-hidden="true">☣</span>' +
      '<span class="zsh-brand-copy">ZOMBIE<span class="zsh-green">CASH</span><small>THE UNDEAD INTERNET</small></span>' +
    '</a>' +
    '<button class="zsh-menu-toggle" type="button" aria-label="OPEN NAVIGATION" aria-controls="zsh-navigation" aria-expanded="false"><span aria-hidden="true">☰</span><span class="zsh-menu-label">MENU</span></button>' +
    '<nav id="zsh-navigation" class="zsh-nav" aria-label="MAIN NAVIGATION">' +
      labels.map(([label, href, id]) => {
        const navPathParts = location.pathname.split('/').filter(Boolean);
        const navPathLocale = navPathParts.length && supportedLocaleSet.has(navPathParts[0]) ? navPathParts[0] : '';
        const navQueryLocale = new URLSearchParams(location.search).get('lang') || '';
        const navLocale = navPathLocale || (supportedLocaleSet.has(navQueryLocale) ? navQueryLocale : 'en');
        const destination = id === 'whitepaper'
          ? (navLocale !== 'en' && localizedPagesByLocale[navLocale]?.has('whitepaper.html') ? '/' + navLocale + '/whitepaper.html' : '/whitepaper.html')
          : target(href);
        const active = (id === 'manual' && file === 'survivor-field-manual.html') ||
          (id === 'whitepaper' && file === 'whitepaper.html') ||
          (id === 'market-data' && file === 'zombcash-market-data.html') ||
          (id === 'vote' && file === 'crew-vote.html') ||
          (id === 'arcade' && file === 'arcade.html') ||
          (id === 'gallery' && file === 'gallery.html') ||
          (id === 'maker' && file === 'zombie-maker.html') ||
          (id === 'hub' && file === 'survivor-hub.html') ||
          (id === 'transmission' && file === 'outbreak-transmission.html') ||
          (id === 'lottery' && file === 'roulette.html') ||
          (id === 'buy' && file === 'buy-zombcash.html');
        return '<a href="' + destination + '"' + (active ? ' aria-current="page"' : '') + '>' + label + '</a>';
      }).join('') +
    '</nav>' +
    '<div class="zsh-actions">' +
      (!isHome ? '<a class="zsh-home home-return-button" href="' + target('/') + '"><span aria-hidden="true">←</span> BACK TO HOME</a>' : '') +
      '<div class="zsh-language-slot"></div>' +
      (loginButton ? '<span class="zsh-preserved-login-slot"></span>' : '<button class="zsh-login-button" type="button" data-zsh-login>LOGIN WITH TELEGRAM</button>') +
    '</div>';

  const actions = header.querySelector('.zsh-actions');
  const languageSlot = header.querySelector('.zsh-language-slot');
  const homeButton = header.querySelector('.zsh-home.home-return-button');
  if (homeButton && actions && languageSlot && homeButton.parentElement !== actions) {
    actions.insertBefore(homeButton, languageSlot);
  }

  const loginSlot = header.querySelector('.zsh-preserved-login-slot');
  if (loginButton && loginSlot) {
    loginButton.classList.add('zsh-login-button');
    loginButton.removeAttribute('data-i18n');
    loginButton.textContent = 'LOGIN WITH TELEGRAM';
    loginSlot.replaceWith(loginButton);
  }

  // Load only the font families needed by the current page language.
  // Brand fonts already declared in a page head are not requested a second time.
  const ensureZshFonts = () => {
    const lang = (document.documentElement.lang || 'en').toLowerCase();
    const links = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
    const hasBrandFonts = links.some(link =>
      link.href.includes('fonts.googleapis.com/css2') && link.href.includes('Orbitron') && link.href.includes('Rajdhani')
    );
    const loaded = new Set(Array.from(document.querySelectorAll('link[data-zsh-font-family]')).map(link => link.dataset.zshFontFamily));
    const addFont = (family, familyName, subsetText = '') => {
      if (loaded.has(familyName)) return;
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      const textParam = subsetText ? '&text=' + encodeURIComponent(subsetText) : '';
      link.href = 'https://fonts.googleapis.com/css2?family=' + family + textParam + '&display=optional';
      link.dataset.zshFontFamily = familyName;
      document.head.append(link);
      loaded.add(familyName);
    };
    if (!hasBrandFonts) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800&family=Rajdhani:wght@400;500;600;700&display=optional';
      link.dataset.zshFontFamily = 'brand';
      document.head.append(link);
      loaded.add('brand');
    }
    const localeFont = lang.startsWith('zh')
      ? { family: 'Noto+Sans+SC:wght@400;500;700', familyName: 'zh', cssFamily: 'Noto Sans SC' }
      : lang === 'ja'
        ? { family: 'Noto+Sans+JP:wght@400;500;700', familyName: 'ja', cssFamily: 'Noto Sans JP' }
        : lang === 'hi'
          ? { family: 'Noto+Sans+Devanagari:wght@400;500;700', familyName: 'hi', cssFamily: 'Noto Sans Devanagari' }
          : null;
    if (!localeFont) return;

    // Avoid loading language fonts on pages whose styles do not use them.
    // Pages that need these fonts declare their stylesheet in <head> to avoid late font swaps.
    const fontNeeded = Array.from(document.querySelectorAll('style')).some(style =>
      style.textContent.includes(localeFont.cssFamily)
    );
    if (!fontNeeded) return;

    // The locale font is only used for the homepage hero heading. Request only those glyphs.
    const subsetText = document.querySelector('.hero-content h1')?.innerText?.replace(/\s+/g, ' ').trim() || '';
    addFont(localeFont.family, localeFont.familyName, subsetText);
  };
  ensureZshFonts();
  document.addEventListener('zombcash:languagechange', ensureZshFonts);

  const style = document.createElement('style');
  style.id = 'zombcash-shared-navigation-style';
  style.textContent = `
    header.zombcash-shared-header{
      position:sticky!important;top:0!important;z-index:10000!important;
      display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;
      align-items:center!important;gap:clamp(10px,1.25vw,20px)!important;
      width:100%!important;max-width:none!important;min-width:0!important;min-height:76px!important;height:auto!important;
      margin:0!important;margin-inline:0!important;padding:12px clamp(16px,3vw,48px)!important;
      border:0!important;border-bottom:1px solid #9bff4533!important;
      background:#050907f5!important;backdrop-filter:blur(12px)!important;
      box-sizing:border-box!important;isolation:isolate;
    }
    header.zombcash-shared-header *{box-sizing:border-box}
    header.zombcash-shared-header .zsh-brand{
      display:flex!important;align-items:center!important;gap:10px!important;min-width:0!important;
      flex:0 0 auto!important;color:#edf5e5!important;text-decoration:none!important;
    }
    header.zombcash-shared-header .zsh-mark{
      display:grid!important;place-items:center!important;flex:0 0 42px!important;
      width:42px!important;height:42px!important;border:1px solid #9bff45!important;border-radius:8px!important;
      color:#9bff45!important;font:400 24px/1 system-ui,sans-serif!important;
      box-shadow:inset 0 0 18px #9bff4518;
    }
    header.zombcash-shared-header .zsh-brand-copy{
      display:block!important;color:#edf5e5!important;font:800 15px/1.2 Orbitron,system-ui,sans-serif!important;
      letter-spacing:-.35px!important;white-space:nowrap!important;
    }
    header.zombcash-shared-header .zsh-green{color:#9bff45!important}
    header.zombcash-shared-header .zsh-brand-copy small{
      display:block!important;margin-top:4px!important;color:#9aa797!important;
      font:600 7px/1.3 Orbitron,system-ui,sans-serif!important;letter-spacing:1.6px!important;white-space:nowrap!important;
    }
    header.zombcash-shared-header .zsh-nav{
      position:absolute!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;
      display:flex!important;align-items:center!important;justify-content:center!important;
      gap:clamp(8px,.85vw,15px)!important;min-width:0!important;max-width:calc(100% - 600px)!important;
      margin:0!important;padding:0!important;border:0!important;background:transparent!important;
      flex-wrap:nowrap!important;overflow:visible!important;max-height:none!important;
    }
    header.zombcash-shared-header .zsh-nav>a{
      display:inline-flex!important;align-items:center!important;justify-content:center!important;
      flex:0 1 auto!important;min-width:0!important;min-height:32px!important;width:auto!important;
      margin:0!important;padding:6px 0!important;border:0!important;background:transparent!important;
      color:#c5d0c3!important;text-decoration:none!important;
      font:600 clamp(7px,.58vw,9px)/1.25 Orbitron,system-ui,sans-serif!important;
      letter-spacing:0!important;white-space:nowrap!important;overflow-wrap:normal!important;word-break:normal!important;
    }
    header.zombcash-shared-header .zsh-nav>a:hover,
    header.zombcash-shared-header .zsh-nav>a[aria-current="page"]{color:#9bff45!important}
    header.zombcash-shared-header .zsh-nav>a[aria-current="page"]{border-bottom:1px solid #9bff45!important;text-decoration:none!important;box-shadow:none!important;background-image:none!important}
    header.zombcash-shared-header .zsh-nav>a,header.zombcash-shared-header .zsh-nav>a::before,header.zombcash-shared-header .zsh-nav>a::after{box-shadow:none!important;text-decoration:none!important;background-image:none!important}
    header.zombcash-shared-header .zsh-nav>a::before,header.zombcash-shared-header .zsh-nav>a::after{content:none!important}
    header.zombcash-shared-header .zsh-actions>.zsh-home{
      flex:0 0 auto!important;min-height:30px!important;padding:7px 9px!important;
      border:1px solid #42613a!important;color:#b8f992!important;font-size:7px!important;
    }
    header.zombcash-shared-header .zsh-actions{
      display:flex!important;align-items:center!important;justify-content:flex-end!important;
      gap:8px!important;min-width:0!important;flex:0 0 auto!important;
    }
    header.zombcash-shared-header .zsh-actions .survivor-entry-button,
    header.zombcash-shared-header .zsh-actions .top-cta{
      display:inline-flex!important;align-items:center!important;justify-content:center!important;
      flex:0 0 auto!important;min-height:36px!important;margin:0!important;padding:9px 12px!important;
      border:1px solid #42613a!important;background:#0b120c!important;color:#b8f992!important;
      font:700 9px/1.2 Orbitron,system-ui,sans-serif!important;white-space:nowrap!important;
    }
    header.zombcash-shared-header .zsh-cta{
      display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;
      flex:0 0 auto!important;min-height:34px!important;max-width:none!important;margin:0!important;padding:9px 10px!important;
      border:1px solid #42613a!important;border-radius:0!important;background:#0b120c!important;
      color:#b8f992!important;text-decoration:none!important;
      font:700 8px/1.2 Orbitron,system-ui,sans-serif!important;white-space:nowrap!important;overflow-wrap:normal!important;
    }
    header.zombcash-shared-header .zsh-cta:hover{border-color:#9bff45!important;color:#d4ffc0!important}
    header.zombcash-shared-header .zsh-language-slot{order:2!important;display:flex!important;align-items:center!important;flex:0 0 auto!important}
    header.zombcash-shared-header .language-switcher{position:relative!important;display:inline-flex!important;flex:0 0 auto!important;margin:0!important;z-index:10002!important}
    header.zombcash-shared-header .language-trigger{
      display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;
      min-width:58px!important;min-height:34px!important;margin:0!important;padding:8px 9px!important;
      border:1px solid #426341!important;border-radius:0!important;background:#0b120c!important;
      color:#b8f992!important;font:700 9px/1.2 Orbitron,system-ui,sans-serif!important;white-space:nowrap!important;cursor:pointer;
    }
    header.zombcash-shared-header .language-menu{top:calc(100% + 8px)!important;right:0!important;z-index:10050!important}
    header.zombcash-shared-header .zsh-menu-toggle{display:none!important}
    header.zombcash-shared-header .zsh-login-button{
      display:inline-flex!important;align-items:center!important;justify-content:center!important;min-height:32px!important;
      padding:7px 9px!important;border:1px solid #42613a!important;background:#0b120c!important;color:#b8f992!important;
      font:700 8px/1.2 Orbitron,system-ui,sans-serif!important;white-space:nowrap!important;cursor:pointer;
    }
    header.zombcash-shared-header .zsh-login-slot{display:flex!important;align-items:center!important}
    /* One shared control system: back, language and account buttons always align. */
    header.zombcash-shared-header .zsh-actions>.zsh-home,
    header.zombcash-shared-header .zsh-actions .language-trigger,
    header.zombcash-shared-header .zsh-actions .survivor-entry-button,
    header.zombcash-shared-header .zsh-actions .top-cta,
    header.zombcash-shared-header .zsh-actions .zsh-login-button{
      display:inline-flex!important;align-items:center!important;justify-content:center!important;
      box-sizing:border-box!important;height:36px!important;min-height:36px!important;
      margin:0!important;padding:0 12px!important;border:1px solid #42613a!important;
      border-radius:2px!important;background:#0b120c!important;color:#b8f992!important;
      font:700 8px/1 Orbitron,system-ui,sans-serif!important;letter-spacing:.1px!important;
      white-space:nowrap!important;vertical-align:middle!important;
    }
    /* Back-to-home uses the same arrow, spacing, sizing and alignment on every page. */
    header.zombcash-shared-header .zsh-actions>.zsh-home{
      display:inline-flex!important;align-items:center!important;justify-content:center!important;
      gap:6px!important;white-space:nowrap!important;text-indent:0!important;
    }
    header.zombcash-shared-header .zsh-actions>.zsh-home>span[aria-hidden="true"]{
      display:inline-block!important;position:static!important;flex:0 0 auto!important;
      width:auto!important;height:auto!important;margin:0!important;padding:0!important;
      font:700 12px/1 Arial,sans-serif!important;line-height:1!important;
      opacity:1!important;visibility:visible!important;transform:none!important;
    }
    header.zombcash-shared-header .zsh-actions>.zsh-home,
    header.zombcash-shared-header .zsh-actions .survivor-entry-button,
    header.zombcash-shared-header .zsh-actions .top-cta,
    header.zombcash-shared-header .zsh-actions .zsh-login-button{cursor:pointer;text-decoration:none!important}
    /* Registration CTA: use the shared navigation button component, not legacy page .top-cta styling. */
    header.zombcash-shared-header .zsh-actions .zsh-login-button{
      appearance:none!important;-webkit-appearance:none!important;display:inline-flex!important;
      align-items:center!important;justify-content:center!important;box-sizing:border-box!important;
      flex:0 0 auto!important;width:auto!important;min-width:max-content!important;height:36px!important;min-height:36px!important;
      margin:0!important;padding:0 12px!important;border:1px solid #42613a!important;border-radius:2px!important;
      background:#0b120c!important;color:#b8f992!important;box-shadow:none!important;
      font:700 8px/1 Orbitron,system-ui,sans-serif!important;letter-spacing:.1px!important;
      text-align:center!important;text-decoration:none!important;text-transform:none!important;
      white-space:nowrap!important;overflow:visible!important;overflow-wrap:normal!important;
    }
    /* Back to Home first, language selector second, registration CTA at far right. */
    header.zombcash-shared-header .zsh-actions>.zsh-home{order:1!important}
    header.zombcash-shared-header .zsh-actions .zsh-language-slot{order:2!important}
    header.zombcash-shared-header .zsh-actions .zsh-login-button{order:4!important}
    header.zombcash-shared-header .zsh-actions>.zsh-home:hover,
    header.zombcash-shared-header .zsh-actions .language-trigger:hover,
    header.zombcash-shared-header .zsh-actions .survivor-entry-button:hover,
    header.zombcash-shared-header .zsh-actions .top-cta:hover,
    header.zombcash-shared-header .zsh-actions .zsh-login-button:hover{
      border-color:#9bff45!important;color:#d4ffc0!important;background:#101b12!important;
    }
    header.zombcash-shared-header .zsh-menu-label{font:700 8px Orbitron,system-ui,sans-serif;letter-spacing:1px}

    /* Shared page typography: consistent hierarchy beneath the common header.
       Keep the home hero and interactive game canvases untouched. */
    /* Strong shared heading rules intentionally outrank legacy per-page IDs. */
    body.zsh-inner-page h1:not(#zsh-never-h1){
      font-family:Orbitron,Arial,sans-serif!important;font-weight:800!important;
      font-size:clamp(38px,4.2vw,58px)!important;
      line-height:1.08!important;letter-spacing:-.035em!important;
      margin:12px 0 18px!important;max-width:100%!important;
      overflow-wrap:anywhere;
    }
    body.zsh-inner-page h2:not(#zsh-never-h2){
      font-family:Orbitron,Arial,sans-serif!important;font-weight:700!important;
      font-size:clamp(21px,2vw,28px)!important;line-height:1.25!important;
      letter-spacing:-.025em!important;
    }
    body.zsh-inner-page h3:not(#zsh-never-h3){
      font-family:Orbitron,Arial,sans-serif!important;font-weight:700!important;
      font-size:clamp(15px,1.35vw,19px)!important;line-height:1.3!important;
    }
    body.zsh-inner-page p:not(.keep-compact),
    body.zsh-inner-page li{
      font-family:Rajdhani,Arial,sans-serif!important;font-size:18px!important;line-height:1.55!important;
    }
    body.zsh-inner-page .eyebrow,
    body.zsh-inner-page .kicker{
      font-family:Orbitron,Arial,sans-serif!important;font-size:11px!important;
      font-weight:700!important;letter-spacing:.16em!important;line-height:1.5!important;
      margin-top:24px!important;margin-bottom:10px!important;
    }
    body.zsh-inner-page .lead{
      font-family:Rajdhani,Arial,sans-serif!important;font-size:clamp(18px,1.55vw,21px)!important;
      line-height:1.55!important;max-width:820px!important;margin:0 0 22px!important;
    }
    body main .eyebrow{
      margin-top:24px!important;margin-bottom:10px!important;
      font-size:clamp(10px,.82vw,12px)!important;line-height:1.5!important;
      letter-spacing:.16em!important;
    }
    body main .lead{
      font-size:clamp(18px,1.55vw,21px)!important;
      line-height:1.55!important;max-width:820px!important;
      margin:0 0 22px!important;
    }
    body.zsh-inner-page main{
      min-width:0!important;
      font-family:Rajdhani,Arial,sans-serif!important;
      font-size:18px;
      line-height:1.6;
    }
    body.zsh-inner-page main h1,
    body.zsh-inner-page h2,
    body.zsh-inner-page h3,
    body.zsh-inner-page h4{
      font-family:Orbitron,Arial,sans-serif!important;
      font-weight:700!important;
      letter-spacing:-.025em;
    }
    body.zsh-inner-page h2{font-size:clamp(22px,2.2vw,30px)!important;line-height:1.25!important}
    body.zsh-inner-page h3{font-size:clamp(16px,1.5vw,20px)!important;line-height:1.3!important}
    body.zsh-inner-page main p,
    body.zsh-inner-page main li{font-family:Rajdhani,Arial,sans-serif!important;font-size:18px;line-height:1.6}
    body.zsh-inner-page main .wrap,
    body.zsh-inner-page main .container,
    body.zsh-inner-page main .page-wrap{box-sizing:border-box;max-width:min(1240px,calc(100% - 48px));margin-left:auto;margin-right:auto}
    /* Normalize legacy page-level wrappers to the same content width. */
    body.zsh-inner-page>.wrap,
    body.zsh-inner-page>.container,
    body.zsh-inner-page>.page-wrap{
      box-sizing:border-box!important;width:min(1240px,calc(100% - 48px))!important;
      max-width:1240px!important;margin-left:auto!important;margin-right:auto!important;
    }
    body.zsh-inner-page main .eyebrow,
    body.zsh-inner-page main .kicker{font-family:Orbitron,Arial,sans-serif!important;font-size:11px!important;font-weight:700!important;letter-spacing:.16em!important;line-height:1.5!important}
    body.zsh-inner-page main .lead{font-family:Rajdhani,Arial,sans-serif!important;font-size:clamp(18px,1.55vw,21px)!important;line-height:1.55!important;max-width:820px!important;margin:0 0 22px!important}
    @media(max-width:1450px){
      header.zombcash-shared-header .zsh-nav{display:none!important}
      header.zombcash-shared-header .zsh-nav.zsh-open{display:flex!important}
      header.zombcash-shared-header .zsh-menu-toggle{display:inline-flex!important;position:absolute!important;left:18px!important;top:50%!important;transform:translateY(-50%)!important;z-index:2!important}
      header.zombcash-shared-header .zsh-brand{margin-left:54px!important}
    }
    @media(max-width:650px){
      body.zsh-inner-page h1{font-size:clamp(32px,8vw,44px)!important;line-height:1.08!important}
      body main .eyebrow{margin-top:18px!important}
      body main .lead{font-size:18px!important}
    }

    @media(min-width:1451px) and (max-width:1700px){
      header.zombcash-shared-header{grid-template-columns:minmax(0,1fr) auto!important;gap:10px!important;padding:10px 18px!important}
      header.zombcash-shared-header .zsh-actions{grid-column:2;grid-row:1}
      header.zombcash-shared-header .zsh-nav{
        position:static!important;left:auto!important;top:auto!important;transform:none!important;
        display:flex!important;grid-column:1/-1;grid-row:2;justify-content:flex-start!important;
        align-items:stretch!important;flex-wrap:wrap!important;gap:4px 16px!important;
        max-width:100%!important;padding:10px 0 3px!important;border-top:1px solid #9bff4520!important;
      }
      header.zombcash-shared-header .zsh-nav.zsh-open{display:flex!important}
      header.zombcash-shared-header .zsh-menu-toggle{
        display:none!important;grid-column:1;grid-row:1;align-items:center!important;justify-content:center!important;
        gap:8px!important;min-width:42px!important;min-height:36px!important;margin:0!important;padding:7px 10px!important;
        border:1px solid #42613a!important;border-radius:0!important;background:#0b120c!important;color:#9bff45!important;
        font-size:17px!important;cursor:pointer;
      }
      header.zombcash-shared-header .zsh-brand{grid-column:1;grid-row:1;justify-self:start;margin-left:0!important}
      header.zombcash-shared-header .zsh-menu-toggle{position:absolute;left:18px;top:50%;transform:translateY(-50%);z-index:2}
      header.zombcash-shared-header .zsh-brand{margin-left:0!important}
      header.zombcash-shared-header .zsh-nav>a{flex:0 0 auto!important;min-height:34px!important;padding:8px 0!important;font-size:8px!important}
      header.zombcash-shared-header .zsh-home{flex-basis:auto!important;width:auto!important}
      header.zombcash-shared-header .language-trigger{min-width:50px!important;padding:7px!important;font-size:8px!important}
      header.zombcash-shared-header .zsh-login-slot{width:100%}
    }
    @media(max-width:650px){
      header.zombcash-shared-header{min-height:68px!important;padding:9px 12px!important;gap:8px!important}
      header.zombcash-shared-header .zsh-brand{gap:7px!important;margin-left:44px!important}
      header.zombcash-shared-header .zsh-mark{flex-basis:34px!important;width:34px!important;height:34px!important;font-size:20px!important}
      header.zombcash-shared-header .zsh-brand-copy{font-size:12px!important}
      header.zombcash-shared-header .zsh-brand-copy small{font-size:6px!important;letter-spacing:1px!important}
      header.zombcash-shared-header .zsh-actions{gap:5px!important}
      header.zombcash-shared-header .zsh-menu-toggle{min-height:34px!important;padding:7px 8px!important}
      header.zombcash-shared-header .zsh-nav{gap:4px 13px!important;max-height:70vh!important;overflow-y:auto!important}
      header.zombcash-shared-header .zsh-nav>a{font-size:8px!important}
      header.zombcash-shared-header .language-trigger{min-width:44px!important;min-height:32px!important;font-size:8px!important}
      header.zombcash-shared-header .zsh-actions>.zsh-home,
      header.zombcash-shared-header .zsh-actions .language-trigger,
      header.zombcash-shared-header .zsh-actions .survivor-entry-button,
      header.zombcash-shared-header .zsh-actions .top-cta,
      header.zombcash-shared-header .zsh-actions .zsh-login-button{
        height:36px!important;min-height:36px!important;padding:0 9px!important;font-size:8px!important;
      }
      header.zombcash-shared-header .language-menu{width:180px!important;max-width:calc(100vw - 20px)!important}
    }
    /* Desktop: reserve separate grid columns for brand, navigation and actions.
       Avoid absolute centering, which let long navigation labels overlap the buttons. */
    @media(min-width:1701px){
      header.zombcash-shared-header{position:sticky!important;left:auto!important;transform:none!important;width:100vw!important;max-width:100vw!important;margin-left:calc(50% - 50vw)!important;margin-right:0!important;grid-template-columns:auto minmax(0,1fr) auto!important;gap:clamp(8px,.7vw,12px)!important}
      header.zombcash-shared-header .zsh-nav{position:static!important;left:auto!important;top:auto!important;transform:none!important;display:flex!important;grid-column:2!important;grid-row:1!important;justify-self:center!important;justify-content:center!important;flex-wrap:nowrap!important;gap:clamp(5px,.45vw,8px)!important;width:auto!important;max-width:100%!important;min-width:0!important;overflow:visible!important}
      header.zombcash-shared-header .zsh-nav>a{font-size:clamp(7px,.48vw,8px)!important;flex:0 1 auto!important}
      header.zombcash-shared-header .zsh-brand{grid-column:1!important;grid-row:1!important}
      header.zombcash-shared-header .zsh-actions{grid-column:3!important;grid-row:1!important;gap:5px!important}
      header.zombcash-shared-header .zsh-actions>.zsh-home,
      header.zombcash-shared-header .zsh-actions .language-trigger,
      header.zombcash-shared-header .zsh-actions .zsh-login-button{padding-left:8px!important;padding-right:8px!important;font-size:7px!important}
    }
    @media(max-width:390px){
      header.zombcash-shared-header{grid-template-columns:minmax(0,1fr) auto!important;padding:8px!important}
      header.zombcash-shared-header .zsh-brand{margin-left:40px!important}
      header.zombcash-shared-header .zsh-brand-copy{font-size:11px!important}
      header.zombcash-shared-header .zsh-brand-copy small{letter-spacing:.5px!important}
    }

    /* FINAL SHARED HEADER OVERRIDE — one predictable two-row layout on every page. */
    header.zombcash-shared-header{
      display:grid!important;
      grid-template-columns:minmax(0,1fr) auto!important;
      grid-template-rows:auto auto!important;
      align-items:center!important;
      gap:0 14px!important;
      width:100vw!important;max-width:100vw!important;
      margin-left:calc(50% - 50vw)!important;margin-right:0!important;
      padding:12px clamp(14px,2.5vw,36px) 0!important;
      min-height:0!important;height:auto!important;
      overflow:visible!important;
    }
    header.zombcash-shared-header .zsh-brand{
      grid-column:1!important;grid-row:1!important;
      margin:0!important;justify-self:start!important;
    }
    header.zombcash-shared-header .zsh-actions{
      grid-column:2!important;grid-row:1!important;
      display:flex!important;justify-self:end!important;
      align-items:center!important;justify-content:flex-end!important;
      flex-wrap:nowrap!important;gap:8px!important;
    }
    /* Unified centered navigation: same button shape and spacing on every page. */
    header.zombcash-shared-header .zsh-nav{
      position:static!important;left:auto!important;top:auto!important;transform:none!important;
      grid-column:1/-1!important;grid-row:2!important;
      display:flex!important;align-items:center!important;justify-content:center!important;
      flex-wrap:wrap!important;gap:8px 10px!important;
      width:100%!important;max-width:100%!important;min-width:0!important;
      margin:10px 0 0!important;padding:12px 0 12px!important;
      border-top:1px solid #9bff4520!important;
      overflow:visible!important;overscroll-behavior:initial!important;
    }
    header.zombcash-shared-header .zsh-nav>a{
      display:inline-flex!important;align-items:center!important;justify-content:center!important;
      flex:0 0 auto!important;min-width:0!important;min-height:34px!important;
      margin:0!important;padding:8px 11px!important;
      border:1px solid #314a30!important;border-radius:3px!important;
      background:linear-gradient(180deg,#101811,#090e0a)!important;
      color:#c5d0c3!important;text-decoration:none!important;
      font:700 clamp(7px,.58vw,9px)/1.2 Orbitron,system-ui,sans-serif!important;
      letter-spacing:.15px!important;white-space:nowrap!important;
      box-shadow:none!important;
    }
    header.zombcash-shared-header .zsh-nav>a:hover,
    header.zombcash-shared-header .zsh-nav>a[aria-current="page"]{
      border-color:#9bff45!important;background:#9bff4510!important;color:#9bff45!important;
    }
    header.zombcash-shared-header .zsh-nav>a[aria-current="page"]{
      box-shadow:inset 0 -2px 0 #9bff45!important;
    }
    /* Consistent action order on every page: Back to Home, language, registration at far right. */
    header.zombcash-shared-header .zsh-actions>.zsh-home{order:1!important}
    header.zombcash-shared-header .zsh-actions .zsh-language-slot{order:2!important}
    header.zombcash-shared-header .zsh-actions .zsh-login-button{order:4!important}
    body.zsh-inner-page>.wrap,
    body.zsh-inner-page>.container,
    body.zsh-inner-page>.page-wrap,
    body.zsh-inner-page>main>.wrap,
    body.zsh-inner-page>main>.container,
    body.zsh-inner-page>main>.page-wrap{
      box-sizing:border-box!important;
      width:min(1240px,calc(100% - 48px))!important;
      max-width:1080px!important;
      margin-left:auto!important;margin-right:auto!important;
    }
    body.zsh-inner-page main h1{
      font-family:Orbitron,Arial,sans-serif!important;
      font-size:clamp(36px,4.1vw,58px)!important;
      line-height:1.08!important;letter-spacing:-.035em!important;
      margin:12px 0 20px!important;
    }
    @media(max-width:900px){
      header.zombcash-shared-header{padding:10px 16px 0!important;gap:0 10px!important}
      header.zombcash-shared-header .zsh-actions{gap:5px!important}
      header.zombcash-shared-header .zsh-actions .zsh-login-button,
      header.zombcash-shared-header .zsh-actions .language-trigger,
      header.zombcash-shared-header .zsh-actions>.zsh-home{
        min-height:32px!important;height:auto!important;padding:7px 8px!important;font-size:7px!important;
      }
      header.zombcash-shared-header .zsh-nav{gap:14px!important;margin-top:8px!important;padding:8px 0!important}
    }
    @media(max-width:560px){
      /* Mobile navigation must stay inside the header and remain collapsed until MENU is tapped. */
      header.zombcash-shared-header{
        grid-template-columns:minmax(0,1fr)!important;
        grid-template-rows:auto auto auto!important;
        padding:10px 12px 0!important;
      }
      header.zombcash-shared-header .zsh-brand{grid-column:1!important;grid-row:1!important}
      header.zombcash-shared-header .zsh-actions{
        grid-column:1!important;grid-row:2!important;justify-self:start!important;
        flex-wrap:wrap!important;justify-content:flex-start!important;margin-top:9px!important;
      }
      header.zombcash-shared-header .zsh-menu-toggle{
        display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;
        position:absolute!important;right:12px!important;top:12px!important;min-height:36px!important;
        padding:8px 10px!important;border:1px solid #42613a!important;border-radius:2px!important;
        background:#0b120c!important;color:#b8f992!important;cursor:pointer!important;z-index:10003!important;
      }
      header.zombcash-shared-header .zsh-nav{
        position:static!important;left:auto!important;top:auto!important;transform:none!important;
        grid-column:1!important;grid-row:3!important;display:none!important;
        width:100%!important;max-width:none!important;min-width:0!important;
        flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;
        flex-wrap:nowrap!important;gap:0!important;margin:10px 0 12px!important;padding:6px!important;
        border:1px solid #263a2a!important;background:#080d09!important;overflow:visible!important;
      }
      header.zombcash-shared-header .zsh-nav.zsh-open{display:flex!important}
      header.zombcash-shared-header .zsh-nav>a{
        display:flex!important;width:100%!important;min-height:40px!important;padding:10px 12px!important;
        justify-content:flex-start!important;border-bottom:1px solid #1b2a1d!important;
        font-size:10px!important;white-space:normal!important;
      }
      header.zombcash-shared-header .zsh-nav>a:last-child{border-bottom:0!important}
      header.zombcash-shared-header .zsh-brand-copy{font-size:12px!important}
      body.zsh-inner-page main h1{font-size:clamp(30px,8vw,42px)!important}
      body.zsh-inner-page>.wrap,
      body.zsh-inner-page>.container,
      body.zsh-inner-page>.page-wrap,
      body.zsh-inner-page>main>.wrap,
      body.zsh-inner-page>main>.container,
      body.zsh-inner-page>main>.page-wrap{
        width:calc(100% - 24px)!important;
      }
    }

    /* FINAL EDGE-TO-EDGE CANVAS RULE: every page uses the same 24px desktop gutters.
       The main site uses the full viewport; only content is constrained to the shared width. */
    html, body { max-width:100%!important; }
    body.zsh-inner-page > main,
    body.zsh-inner-page > .wrap,
    body.zsh-inner-page > .container,
    body.zsh-inner-page > .page-wrap {
      box-sizing:border-box!important;
      width:calc(100% - 48px)!important;
      max-width:1440px!important;
      margin-left:auto!important;
      margin-right:auto!important;
    }
    body.zsh-inner-page > main > .wrap,
    body.zsh-inner-page > main > .container,
    body.zsh-inner-page > main > .page-wrap {
      box-sizing:border-box!important;
      width:100%!important;
      max-width:none!important;
      margin-left:auto!important;
      margin-right:auto!important;
    }
    body.zsh-inner-page > main > section,
    body.zsh-inner-page > main > article {
      box-sizing:border-box!important;
      width:100%!important;
      max-width:none!important;
      margin-left:auto!important;
      margin-right:auto!important;
    }
    @media(max-width:700px) {
      body.zsh-inner-page > main,
      body.zsh-inner-page > .wrap,
      body.zsh-inner-page > .container,
      body.zsh-inner-page > .page-wrap {
        width:calc(100% - 24px)!important;
      }
    }
    /* One centered page canvas across all inner pages. */
    /* SINGLE SITE-WIDE CONTENT GRID: identical left/right gutters on every page. */
    body.zsh-inner-page > main,
    body.zsh-inner-page > .wrap,
    body.zsh-inner-page > .container,
    body.zsh-inner-page > .page-wrap,
    body.zsh-inner-page > main > .wrap,
    body.zsh-inner-page > main > .container,
    body.zsh-inner-page > main > .page-wrap {
      box-sizing:border-box!important;
      width:calc(100% - 64px)!important;
      max-width:1440px!important;
      margin-left:auto!important;
      margin-right:auto!important;
    }
    body.zsh-inner-page main .wrap,
    body.zsh-inner-page main .container,
    body.zsh-inner-page main .page-wrap {
      box-sizing:border-box!important;
      width:100%!important;
      max-width:1440px!important;
      margin-left:auto!important;
      margin-right:auto!important;
    }
    body.zsh-inner-page main > section,
    body.zsh-inner-page main > article {
      box-sizing:border-box!important;
      max-width:100%!important;
    }
    @media(max-width:700px) {
      body.zsh-inner-page > main,
      body.zsh-inner-page > .wrap,
      body.zsh-inner-page > .container,
      body.zsh-inner-page > .page-wrap,
      body.zsh-inner-page > main > .wrap,
      body.zsh-inner-page > main > .container,
      body.zsh-inner-page > main > .page-wrap {
        width:calc(100% - 32px)!important;
      }
    }
    /* Reduce oversized side gutters while keeping every page on one shared canvas. */
    body.zsh-inner-page>main{
      box-sizing:border-box!important;width:min(1440px,calc(100% - 32px))!important;
      max-width:1440px!important;margin-left:auto!important;margin-right:auto!important;
    }
    body.zsh-inner-page>main>.wrap,body.zsh-inner-page>main>.container,body.zsh-inner-page>main>.page-wrap,
    body.zsh-inner-page>.wrap,body.zsh-inner-page>.container,body.zsh-inner-page>.page-wrap{
      box-sizing:border-box!important;width:min(1440px,calc(100% - 32px))!important;
      max-width:1440px!important;margin-left:auto!important;margin-right:auto!important;
    }
    body.zsh-inner-page main .wrap,body.zsh-inner-page main .container,body.zsh-inner-page main .page-wrap{
      box-sizing:border-box!important;max-width:1440px!important;margin-left:auto!important;margin-right:auto!important;
    }
    @media(max-width:900px){
      /* Final tablet/mobile override: never show the full desktop link grid by default. */
      header.zombcash-shared-header{
        position:sticky!important;display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;
        grid-template-rows:auto auto auto!important;gap:0 10px!important;
        min-height:0!important;height:auto!important;padding:12px 16px 10px!important;
      }
      header.zombcash-shared-header .zsh-brand{grid-column:1!important;grid-row:1!important;min-height:42px!important}
      header.zombcash-shared-header .zsh-menu-toggle{
        display:inline-flex!important;grid-column:2!important;grid-row:1!important;
        position:static!important;left:auto!important;right:auto!important;top:auto!important;transform:none!important;
        align-self:center!important;justify-self:end!important;min-height:36px!important;padding:8px 10px!important;
        border:1px solid #42613a!important;border-radius:2px!important;background:#0b120c!important;
        color:#b8f992!important;font:700 9px/1 Orbitron,system-ui,sans-serif!important;z-index:10003!important;
      }
      header.zombcash-shared-header .zsh-actions{
        grid-column:1 / -1!important;grid-row:2!important;display:flex!important;flex-wrap:wrap!important;
        justify-content:flex-start!important;align-items:center!important;gap:7px!important;
        width:100%!important;margin:10px 0 0!important;
      }
      header.zombcash-shared-header .zsh-nav,
      header.zombcash-shared-header .zsh-nav.zsh-open{
        position:static!important;left:auto!important;top:auto!important;transform:none!important;
        grid-column:1 / -1!important;grid-row:3!important;display:none!important;
        flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;
        flex-wrap:nowrap!important;gap:0!important;width:100%!important;max-width:none!important;min-width:0!important;
        max-height:65vh!important;overflow-y:auto!important;overflow-x:hidden!important;
        margin:10px 0 0!important;padding:6px!important;border:1px solid #263a2a!important;
        background:#080d09!important;
      }
      header.zombcash-shared-header .zsh-nav.zsh-open{display:flex!important}
      header.zombcash-shared-header .zsh-nav>a{
        display:flex!important;flex:0 0 auto!important;justify-content:flex-start!important;
        width:100%!important;min-height:40px!important;padding:10px 12px!important;
        border-bottom:1px solid #1b2a1d!important;font-size:10px!important;white-space:normal!important;
      }
      header.zombcash-shared-header .zsh-nav>a:last-child{border-bottom:0!important}
      header.zombcash-shared-header .zsh-actions .zsh-login-button,
      header.zombcash-shared-header .zsh-actions .language-trigger,
      header.zombcash-shared-header .zsh-actions>.zsh-home{
        height:36px!important;min-height:36px!important;padding:0 10px!important;font-size:8px!important;
      }
    }
    @media(max-width:560px){
      body.zsh-inner-page>main,body.zsh-inner-page>main>.wrap,body.zsh-inner-page>main>.container,body.zsh-inner-page>main>.page-wrap,
      body.zsh-inner-page>.wrap,body.zsh-inner-page>.container,body.zsh-inner-page>.page-wrap{width:calc(100% - 20px)!important}
      header.zombcash-shared-header{padding:10px 12px!important}
      header.zombcash-shared-header .zsh-brand-copy{font-size:12px!important}
    }


    /* FINAL DESKTOP REPAIR: one predictable row on wide screens; no wrapped last link. */
    @media (min-width: 1200px) {
      header.zombcash-shared-header {
        display: grid !important;
        grid-template-columns: 220px minmax(0, 1fr) 205px !important;
        grid-template-rows: auto !important;
        align-items: center !important;
        gap: 12px !important;
        min-height: 76px !important;
        padding: 12px clamp(16px, 3vw, 48px) !important;
      }
      header.zombcash-shared-header .zsh-brand {
        grid-column: 1 !important;
        grid-row: 1 !important;
        margin: 0 !important;
        justify-self: start !important;
      }
      header.zombcash-shared-header .zsh-nav,
      header.zombcash-shared-header .zsh-nav.zsh-open {
        position: static !important;
        grid-column: 2 !important;
        grid-row: 1 !important;
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: nowrap !important;
        align-items: center !important;
        justify-content: center !important;
        gap: clamp(5px, .55vw, 9px) !important;
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        overflow: visible !important;
        transform: none !important;
      }
      header.zombcash-shared-header .zsh-nav > a {
        flex: 0 1 auto !important;
        min-width: 0 !important;
        padding: 6px 0 !important;
        font-size: clamp(7px, .48vw, 8px) !important;
        letter-spacing: 0 !important;
        white-space: nowrap !important;
      }
      header.zombcash-shared-header .zsh-actions {
        grid-column: 3 !important;
        grid-row: 1 !important;
        display: flex !important;
        flex-wrap: nowrap !important;
        justify-content: flex-end !important;
        gap: 6px !important;
        width: auto !important;
        margin: 0 !important;
      }
      header.zombcash-shared-header .zsh-menu-toggle {
        display: none !important;
      }
    }
    /* Tablet landscape: use a menu instead of crushing the desktop navigation. */
    @media (min-width: 761px) and (max-width: 1199px) {
      header.zombcash-shared-header {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) auto !important;
        grid-template-rows: auto auto !important;
        gap: 8px 12px !important;
        padding: 12px 20px !important;
      }
      header.zombcash-shared-header .zsh-brand {
        grid-column: 1 !important;
        grid-row: 1 !important;
        margin: 0 !important;
      }
      header.zombcash-shared-header .zsh-menu-toggle {
        display: inline-flex !important;
        position: static !important;
        grid-column: 2 !important;
        grid-row: 1 !important;
        transform: none !important;
      }
      header.zombcash-shared-header .zsh-actions {
        grid-column: 1 / -1 !important;
        grid-row: 2 !important;
        justify-content: flex-start !important;
        margin: 0 !important;
      }
      header.zombcash-shared-header .zsh-nav,
      header.zombcash-shared-header .zsh-nav.zsh-open {
        position: static !important;
        grid-column: 1 / -1 !important;
        grid-row: 3 !important;
        display: none !important;
        flex-direction: column !important;
        align-items: stretch !important;
        width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        padding: 6px !important;
        border: 1px solid #263a2a !important;
        background: #080d09 !important;
        transform: none !important;
      }
      header.zombcash-shared-header .zsh-nav.zsh-open { display: flex !important; }
      header.zombcash-shared-header .zsh-nav > a {
        width: 100% !important;
        min-height: 38px !important;
        padding: 9px 12px !important;
        font-size: 10px !important;
        white-space: normal !important;
      }
    }


    /* Desktop primary navigation: clean text links, not a row of boxed buttons. */
    @media (min-width: 1200px) {
      header.zombcash-shared-header .zsh-nav > a {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        min-height: 28px !important;
        margin: 0 !important;
        padding: 5px 0 !important;
        border: 0 !important;
        border-radius: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
        color: #c5d0c3 !important;
        font-size: clamp(8px, .58vw, 10px) !important;
        font-weight: 600 !important;
        letter-spacing: 0 !important;
        text-decoration: none !important;
      }
      header.zombcash-shared-header .zsh-nav > a:hover {
        color: #9bff45 !important;
        background: transparent !important;
        border: 0 !important;
        box-shadow: none !important;
      }
      header.zombcash-shared-header .zsh-nav > a[aria-current="page"] {
        color: #9bff45 !important;
        background: transparent !important;
        border: 0 !important;
        box-shadow: inset 0 -1px 0 #9bff45 !important;
      }
    }

    /* Mobile-only layout overrides. Desktop navigation remains unchanged. */
    @media (max-width: 760px) {
      header.zombcash-shared-header {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) auto !important;
        grid-template-rows: auto auto auto !important;
        gap: 0 10px !important;
        padding: 10px 12px 0 !important;
        min-height: 0 !important;
        height: auto !important;
      }
      header.zombcash-shared-header .zsh-brand {
        grid-column: 1 !important;
        grid-row: 1 !important;
        margin: 0 !important;
        min-width: 0 !important;
        justify-self: start !important;
      }
      header.zombcash-shared-header .zsh-menu-toggle {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        position: absolute !important;
        right: 12px !important;
        left: auto !important;
        top: 12px !important;
        transform: none !important;
        min-height: 36px !important;
        padding: 8px 10px !important;
        z-index: 10003 !important;
      }
      header.zombcash-shared-header .zsh-actions {
        grid-column: 1 / -1 !important;
        grid-row: 2 !important;
        justify-self: start !important;
        display: flex !important;
        flex-wrap: wrap !important;
        justify-content: flex-start !important;
        gap: 6px !important;
        margin: 9px 0 0 !important;
        min-width: 0 !important;
      }
      header.zombcash-shared-header .zsh-nav {
        position: static !important;
        left: auto !important;
        top: auto !important;
        transform: none !important;
        grid-column: 1 / -1 !important;
        grid-row: 3 !important;
        display: none !important;
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        flex-direction: column !important;
        align-items: stretch !important;
        justify-content: flex-start !important;
        flex-wrap: nowrap !important;
        gap: 0 !important;
        margin: 10px 0 12px !important;
        padding: 6px !important;
        overflow-y: auto !important;
        max-height: 65vh !important;
      }
      header.zombcash-shared-header .zsh-nav.zsh-open { display: flex !important; }
      header.zombcash-shared-header .zsh-nav > a {
        display: flex !important;
        width: 100% !important;
        min-height: 40px !important;
        padding: 10px 12px !important;
        justify-content: flex-start !important;
        white-space: normal !important;
      }
      header.zombcash-shared-header .zsh-brand-copy { font-size: 12px !important; }
      header.zombcash-shared-header .zsh-brand-copy small {
        font-size: 6px !important;
        letter-spacing: 1px !important;
      }
      header.zombcash-shared-header .zsh-actions > .zsh-home,
      header.zombcash-shared-header .zsh-actions .language-trigger,
      header.zombcash-shared-header .zsh-actions .zsh-login-button {
        height: 34px !important;
        min-height: 34px !important;
        padding: 0 8px !important;
        font-size: 7px !important;
      }
    }
    @media (max-width: 390px) {
      header.zombcash-shared-header { padding: 9px 8px 0 !important; }
      header.zombcash-shared-header .zsh-brand { gap: 6px !important; }
      header.zombcash-shared-header .zsh-brand-copy { font-size: 11px !important; }
      header.zombcash-shared-header .zsh-actions { gap: 4px !important; }
      header.zombcash-shared-header .zsh-actions > .zsh-home,
      header.zombcash-shared-header .zsh-actions .language-trigger,
      header.zombcash-shared-header .zsh-actions .zsh-login-button {
        padding: 0 6px !important;
        font-size: 6px !important;
      }
    }



    /* 2026-10-23 layout repair: keep actions and nav in separate rows at common desktop widths. */
    header.zombcash-shared-header {
      width:100%!important;max-width:100%!important;
      margin-left:0!important;margin-right:0!important;
    }
    header.zombcash-shared-header .zsh-actions>.zsh-home{order:1!important}
    header.zombcash-shared-header .zsh-actions .zsh-language-slot{order:2!important}
    header.zombcash-shared-header .zsh-actions .zsh-login-button{order:4!important}
    @media (min-width:1200px) and (max-width:1699px) {
      header.zombcash-shared-header {
        grid-template-columns:minmax(0,1fr) auto!important;
        grid-template-rows:auto auto!important;
        align-items:center!important;gap:8px 16px!important;
        padding:12px clamp(16px,2.5vw,36px)!important;
      }
      header.zombcash-shared-header .zsh-brand{grid-column:1!important;grid-row:1!important}
      header.zombcash-shared-header .zsh-actions{
        grid-column:2!important;grid-row:1!important;flex-wrap:nowrap!important;
        width:auto!important;max-width:100%!important;justify-content:flex-end!important;
      }
      header.zombcash-shared-header .zsh-nav,
      header.zombcash-shared-header .zsh-nav.zsh-open {
        position:static!important;grid-column:1/-1!important;grid-row:2!important;
        display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;
        justify-content:flex-start!important;align-items:center!important;
        gap:4px 18px!important;width:100%!important;max-width:100%!important;
        margin:0!important;padding:10px 0 2px!important;
        border-top:1px solid #9bff4520!important;transform:none!important;
      }
      header.zombcash-shared-header .zsh-menu-toggle{display:none!important}
    }

    /* LAST-WINS desktop override: primary nav items are text links, not boxed buttons. */
    @media (min-width: 1200px) {
      header.zombcash-shared-header .zsh-nav > a,
      header.zombcash-shared-header .zsh-nav > a::before,
      header.zombcash-shared-header .zsh-nav > a::after {
        border: 0 !important;
        border-radius: 0 !important;
        background: transparent !important;
        background-image: none !important;
        box-shadow: none !important;
        outline: 0 !important;
        text-decoration: none !important;
      }
      header.zombcash-shared-header .zsh-nav > a {
        min-height: 28px !important;
        padding: 5px 0 !important;
        color: #c5d0c3 !important;
        font-size: clamp(8px, .58vw, 10px) !important;
      }
      header.zombcash-shared-header .zsh-nav > a:hover {
        color: #9bff45 !important;
      }
      header.zombcash-shared-header .zsh-nav > a[aria-current="page"] {
        color: #9bff45 !important;
        box-shadow: inset 0 -1px 0 #9bff45 !important;
      }
    }


    /* Unified desktop header: brand and actions on row 1, centered navigation on row 2.
       Use the same layout at every desktop width and on every page using shared-nav.js. */
    @media (min-width: 1200px) {
      header.zombcash-shared-header {
        display:grid!important;
        grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important;
        grid-template-rows:auto auto!important;
        align-items:center!important;
        gap:8px 16px!important;
        min-height:0!important;
        padding:12px clamp(16px,2.5vw,36px) 10px!important;
      }
      header.zombcash-shared-header .zsh-brand {
        grid-column:1!important;grid-row:1!important;justify-self:start!important;
      }
      header.zombcash-shared-header .zsh-actions {
        grid-column:3!important;grid-row:1!important;justify-self:end!important;
        display:flex!important;flex-wrap:nowrap!important;justify-content:flex-end!important;
      }
      header.zombcash-shared-header .zsh-nav,
      header.zombcash-shared-header .zsh-nav.zsh-open {
        position:static!important;left:auto!important;top:auto!important;transform:none!important;
        grid-column:1 / -1!important;grid-row:2!important;
        display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;
        justify-content:center!important;align-items:center!important;
        gap:clamp(8px,.9vw,16px)!important;width:100%!important;max-width:none!important;
        min-width:0!important;margin:0!important;padding:8px 0 0!important;
        border:0!important;border-top:1px solid #9bff4520!important;
        background:transparent!important;overflow:visible!important;
      }
      header.zombcash-shared-header .zsh-nav>a {
        flex:0 1 auto!important;width:auto!important;min-width:0!important;
        min-height:28px!important;padding:5px 0!important;
        font-size:clamp(8px,.58vw,10px)!important;white-space:nowrap!important;
      }
      header.zombcash-shared-header .zsh-menu-toggle {display:none!important}
    }


    /* Mobile hotfix 2026-10-24: keep language and account actions on the right. */
    @media (max-width: 760px) {
      header.zombcash-shared-header {
        grid-template-columns:minmax(0,1fr) auto!important;
        overflow:visible!important;
      }
      header.zombcash-shared-header .zsh-menu-toggle {
        position:static!important;
        grid-column:2!important;
        grid-row:1!important;
        justify-self:end!important;
        align-self:center!important;
        margin:0!important;
      }
      header.zombcash-shared-header .zsh-actions {
        grid-column:1 / -1!important;
        grid-row:2!important;
        width:100%!important;
        display:flex!important;
        flex-wrap:nowrap!important;
        align-items:center!important;
        justify-content:flex-end!important;
        gap:6px!important;
        margin:9px 0 0!important;
        min-width:0!important;
      }
      header.zombcash-shared-header .zsh-language-slot {
        order:2!important;display:flex!important;align-items:center!important;flex:0 0 auto!important;
      }
      header.zombcash-shared-header .zsh-actions>.zsh-home { order:1!important; }
      header.zombcash-shared-header .zsh-actions .zsh-login-button { order:4!important; }
      header.zombcash-shared-header .language-switcher {
        position:relative!important;flex:0 0 auto!important;max-width:none!important;
      }
      header.zombcash-shared-header .language-menu {
        position:absolute!important;top:calc(100% + 6px)!important;right:0!important;left:auto!important;
        width:min(220px, calc(100vw - 24px))!important;max-width:calc(100vw - 24px)!important;
        max-height:min(60vh, 360px)!important;overflow-y:auto!important;z-index:10050!important;
      }
      header.zombcash-shared-header .zsh-nav {
        position:static!important;left:auto!important;top:auto!important;transform:none!important;
        grid-column:1 / -1!important;grid-row:3!important;display:none!important;
        width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;
      }
      header.zombcash-shared-header .zsh-nav.zsh-open { display:flex!important; }
      html, body { max-width:100%; overflow-x:clip; }
    }
    @media (max-width: 390px) {
      header.zombcash-shared-header .zsh-actions { gap:4px!important; }
      header.zombcash-shared-header .zsh-actions>.zsh-home,
      header.zombcash-shared-header .zsh-actions .language-trigger,
      header.zombcash-shared-header .zsh-actions .zsh-login-button {
        padding-left:6px!important;padding-right:6px!important;font-size:6px!important;
      }
    }
  `;
  /* Ensure every page using the shared header gets the Telegram registration modal. */
  if (!document.querySelector('script[src*="survivor-auth.js"]')) {
    const authScript = document.createElement('script');
    authScript.src = '/survivor-auth.js?v=telegram-register-20261030-01';
    authScript.defer = true;
    document.head.append(authScript);
  }

  document.head.querySelector('#zombcash-shared-navigation-style')?.remove();
  document.head.append(style);
  // Load the unified cinematic graphite visual layer after legacy page styles.
  if (!document.getElementById('zc-cinematic-theme')) {
    const cinematicTheme = document.createElement('link');
    cinematicTheme.id = 'zc-cinematic-theme';
    cinematicTheme.rel = 'stylesheet';
    cinematicTheme.href = '/cinematic-theme.css?v=20261114-1';
    document.head.append(cinematicTheme);
  }

  const toggle = header.querySelector('.zsh-menu-toggle');
  const nav = header.querySelector('.zsh-nav');
  const menuAriaLabels = {
    de: ['Navigation öffnen', 'Navigation schließen'],
    fr: ['Ouvrir la navigation', 'Fermer la navigation'],
    it: ['Apri la navigazione', 'Chiudi la navigazione'],
    ja: ['ナビゲーションを開く', 'ナビゲーションを閉じる'],
    'zh-CN': ['打开导航', '关闭导航'],
    ru: ['Открыть навигацию', 'Закрыть навигацию'],
    tr: ['Gezinmeyi aç', 'Gezinmeyi kapat'],
    hi: ['नेविगेशन खोलें', 'नेविगेशन बंद करें']
  };
  const updateMenuToggleLabel = (open) => {
    const language = document.documentElement.lang || 'en';
    const labels = menuAriaLabels[language] || ['Open navigation', 'Close navigation'];
    const visibleLabel = toggle.querySelector('.zsh-menu-label')?.textContent.trim() || 'MENU';
    toggle.setAttribute('aria-label', visibleLabel + ' — ' + labels[open ? 1 : 0]);
  };
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('zsh-open');
    toggle.setAttribute('aria-expanded', String(open));
    updateMenuToggleLabel(open);
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      nav.classList.remove('zsh-open');
      toggle.setAttribute('aria-expanded', 'false');
      updateMenuToggleLabel(false);
    }
  });

  // Escape closes the disclosure menu and returns keyboard focus to its trigger.
  // Tab and Shift+Tab remain in the document's natural navigation order.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !nav.classList.contains('zsh-open')) return;
    event.preventDefault();
    nav.classList.remove('zsh-open');
    toggle.setAttribute('aria-expanded', 'false');
    updateMenuToggleLabel(false);
    toggle.focus();
  });

  // Keep the generated navigation labels in sync with the existing nine-language selector.
  const navDictionary = {
    de:['STARTSEITE','FELDHANDBUCH','WHITEPAPER','MARKTDATEN','ÜBERTRAGUNGEN','CREW-ABSTIMMUNG','ÜBERLEBENDEN-ZENTRUM','ARCADE','ZOMBIE-GALERIE','ZOMBIE-GENERATOR','LOTTERIE','$ZOMBCASH KAUFEN','ZURÜCK ZUR STARTSEITE','MIT TELEGRAM REGISTRIEREN','TELEGRAM ÖFFNEN','MENÜ'],
    fr:['ACCUEIL','MANUEL DE TERRAIN','LIVRE BLANC','DONNÉES DE MARCHÉ','TRANSMISSIONS','VOTE DE L’ÉQUIPE','CENTRE DES SURVIVANTS','ARCADE','GALERIE ZOMBIE','CRÉATEUR DE ZOMBIES','LOTERIE','ACHETER $ZOMBCASH','RETOUR À L’ACCUEIL','S’INSCRIRE AVEC TELEGRAM','OUVRIR TELEGRAM','MENU'],
    it:['HOME','MANUALE DA CAMPO','WHITEPAPER','DATI DI MERCATO','TRASMISSIONI','VOTO DELLA CREW','CENTRO DEI SOPRAVVISSUTI','ARCADE','GALLERIA ZOMBIE','CREA ZOMBIE','LOTTERIA','COMPRA $ZOMBCASH','TORNA ALLA HOME','REGISTRATI CON TELEGRAM','APRI TELEGRAM','MENU'],
    ja:['ホーム','サバイバルガイド','ホワイトペーパー','マーケットデータ','ニュース配信','クルー投票','サバイバーハブ','アーケード','ゾンビギャラリー','ゾンビメーカー','宝くじ','$ZOMBCASHを購入','ホームに戻る','TELEGRAMで登録','Telegramを開く','メニュー'],
    'zh-CN':['首页','生存指南','白皮书','市场数据','疫情快讯','团队投票','幸存者中心','街机游戏','僵尸画廊','僵尸制作器','抽奖','购买 $ZOMBCASH','返回首页','使用 TELEGRAM 注册','打开 Telegram','菜单'],
    ru:['ГЛАВНАЯ','ПОЛЕВОЕ РУКОВОДСТВО','ДОКУМЕНТ ПРОЕКТА','РЫНОЧНЫЕ ДАННЫЕ','ТРАНСЛЯЦИЯ','ГОЛОСОВАНИЕ КОМАНДЫ','ЦЕНТР ВЫЖИВШИХ','АРКАДА','ГАЛЕРЕЯ ЗОМБИ','СОЗДАТЕЛЬ ЗОМБИ','ЛОТЕРЕЯ','КУПИТЬ $ZOMBCASH','НА ГЛАВНУЮ','РЕГИСТРАЦИЯ ЧЕРЕЗ TELEGRAM','ОТКРЫТЬ TELEGRAM','МЕНЮ'],
    tr:['ANA SAYFA','SAHA REHBERİ','PROJE TANITIM BELGESİ','PİYASA VERİLERİ','YAYINLAR','EKİP OYLAMASI','HAYATTA KALANLAR MERKEZİ','ARCADE','ZOMBİ GALERİSİ','ZOMBİ OLUŞTURUCU','ÇEKİLİŞ','$ZOMBCASH SATIN AL','ANA SAYFAYA DÖN','TELEGRAM İLE KAYIT OL','TELEGRAM’I AÇ','MENÜ'],
    hi:['होम','जीवन रक्षा मार्गदर्शिका','व्हाइटपेपर','बाज़ार डेटा','प्रसारण','टीम मतदान','सर्वाइवर केंद्र','आर्केड','ज़ॉम्बी गैलरी','ज़ॉम्बी मेकर','लॉटरी','$ZOMBCASH खरीदें','होम पर लौटें','TELEGRAM से पंजीकरण करें','TELEGRAM खोलें','मेन्यू']
  };
  function localizeNav(language) {
    const translated = navDictionary[language];
    const links = [...nav.querySelectorAll(':scope > a')].filter(link => !link.classList.contains('zsh-home'));
    labels.forEach((item, index) => {
      if (!links[index]) return;
      links[index].textContent = translated ? translated[index] : item[0];
      links[index].href = target(item[1]);
    });
    const back = header.querySelector('.zsh-actions > .zsh-home');
    if (back) back.innerHTML = '<span aria-hidden="true">←</span> ' + (translated ? translated[12] : 'BACK TO HOME');
    /* The approved site-wide account action is LOGIN WITH TELEGRAM on every page. */
    const menuLabel = header.querySelector('.zsh-menu-label');
    if (menuLabel) menuLabel.textContent = translated ? translated[15] : 'MENU';
    const brandSmall = header.querySelector('.zsh-brand-copy small');
    const brandLabels = {de:'DAS INTERNET DER UNTOTEN',fr:'L’INTERNET DES MORTS-VIVANTS',it:'INTERNET DEI NON MORTI',ja:'アンデッド・インターネット','zh-CN':'不死者互联网',ru:'ИНТЕРНЕТ НЕЖИТИ',tr:'YAŞAYAN ÖLÜLERİN İNTERNETİ',hi:'मरे हुओं का इंटरनेट'};
    if (brandSmall) brandSmall.textContent = language === 'en' ? 'THE UNDEAD INTERNET' : (brandLabels[language] || 'THE UNDEAD INTERNET');
    const brand = header.querySelector('.zsh-brand');
    if (brand) {
      const visibleBrand = (brand.querySelector('.zsh-brand-copy')?.textContent || 'ZOMBIECASH').replace(/\s+/g, ' ').trim();
      brand.setAttribute('aria-label', visibleBrand + ' HOME');
    }
    const menuToggle = header.querySelector('.zsh-menu-toggle');
    const menuAria = {de:['Navigation öffnen','Navigation schließen'],fr:['Ouvrir la navigation','Fermer la navigation'],it:['Apri la navigazione','Chiudi la navigazione'],ja:['ナビゲーションを開く','ナビゲーションを閉じる'],'zh-CN':['打开导航','关闭导航'],ru:['Открыть навигацию','Закрыть навигацию'],tr:['Gezinmeyi aç','Gezinmeyi kapat'],hi:['नेविगेशन खोलें','नेविगेशन बंद करें']};
    if (menuToggle) updateMenuToggleLabel(nav.classList.contains('zsh-open'));
    const languageTrigger = header.querySelector('.language-trigger');
    const languageAria = {de:'Sprache auswählen',fr:'Choisir la langue',it:'Scegli la lingua',ja:'言語を選択','zh-CN':'选择语言',ru:'Выбрать язык',tr:'Dil seçin',hi:'भाषा चुनें'};
    if (languageTrigger) {
      const visibleLanguage = languageTrigger.textContent.trim().replace(/\s+/g, ' ');
      languageTrigger.setAttribute('aria-label', visibleLanguage + ' — ' + (languageAria[language] || 'Choose language'));
    }
    const lineControl = document.querySelector('#zsh-about-footer .zsh-footer-line');
    const lineLabels = {de:'LINE HINZUFÜGEN',fr:'AJOUTER LINE',it:'AGGIUNGI LINE',ja:'LINEを追加','zh-CN':'添加 LINE',ru:'ДОБАВИТЬ LINE',tr:'LINE EKLE',hi:'LINE जोड़ें'};
    if (lineControl) {
      lineControl.textContent = language === 'en' ? 'ADD LINE' : (lineLabels[language] || 'ADD LINE');
      lineControl.setAttribute('aria-label', lineControl.textContent.trim() + ' — ZombieCash on LINE');
    }
    const loginControl = header.querySelector('.zsh-login-button');
    if (loginControl) {
      const loginLabels = {de:'MIT TELEGRAM ANMELDEN',fr:'SE CONNECTER AVEC TELEGRAM',it:'ACCEDI CON TELEGRAM',ja:'TELEGRAMでログイン','zh-CN':'使用 TELEGRAM 登录',ru:'ВОЙТИ ЧЕРЕЗ TELEGRAM',tr:'TELEGRAM İLE GİRİŞ',hi:'TELEGRAM से लॉग इन करें'};
      loginControl.textContent = language === 'en' ? 'LOGIN WITH TELEGRAM' : (loginLabels[language] || 'LOGIN WITH TELEGRAM');
    }
  }
  const readLanguage = () => {
    // A localized URL is authoritative. Do not render English navigation first
    // just because localStorage contains a language selected on another page.
    const pathParts = location.pathname.split('/').filter(Boolean);
    const routeLanguage = pathParts.length >= 1 && navDictionary[pathParts[0]] ? pathParts[0] : 'en';
    // The URL is the source of truth for page language. A saved preference must
    // never translate an English-only article or tool page into another language.
    // Language switching should navigate to the matching localized URL instead.
    localizeNav(routeLanguage);
  };
  document.addEventListener('zombcash:languagechange', event => localizeNav(event.detail && event.detail.language || 'en'));
  const lineFriendLink = document.querySelector('#zsh-about-footer .zsh-footer-line');
  if (lineFriendLink && !lineFriendLink.dataset.zcTracked) {
    lineFriendLink.dataset.zcTracked = '1';
    lineFriendLink.addEventListener('click', () => { try { if (typeof window.gtag === 'function') window.gtag('event','line_add_friend_click',{event_category:'community',event_label:'footer',page_path:location.pathname,language:document.documentElement.lang||'en'}); } catch (_) {} });
  }
  readLanguage();

  // Shared fixed page-scroll controls: identical size and position on every page.
  const ensurePageScrollControls = () => {
    let controls = document.querySelector('.page-scroll-controls');
    if (!controls) {
      controls = document.createElement('div');
      controls.className = 'page-scroll-controls';
      controls.setAttribute('aria-label', 'Page navigation');
      controls.innerHTML = '<button type="button" id="scroll-to-top" aria-label="Scroll to top" title="Back to top"><span aria-hidden="true">↑</span></button><button type="button" id="scroll-to-bottom" aria-label="Scroll to bottom" title="Go to bottom"><span aria-hidden="true">↓</span></button>';
      document.body.appendChild(controls);
    }
    const topButton = controls.querySelector('#scroll-to-top');
    const bottomButton = controls.querySelector('#scroll-to-bottom');
    if (topButton && !topButton.dataset.zshBound) {
      topButton.dataset.zshBound = '1';
      topButton.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));
    }
    if (bottomButton && !bottomButton.dataset.zshBound) {
      bottomButton.dataset.zshBound = '1';
      bottomButton.addEventListener('click', () => window.scrollTo({top:Math.max(document.documentElement.scrollHeight, document.body.scrollHeight), behavior:'smooth'}));
    }
    if (!document.getElementById('zsh-shared-scroll-controls-style')) {
      const style = document.createElement('style');
      style.id = 'zsh-shared-scroll-controls-style';
      style.textContent = '.page-scroll-controls{position:fixed!important;z-index:1000!important;right:clamp(12px,2vw,26px)!important;bottom:clamp(18px,4vh,34px)!important;display:flex!important;flex-direction:column!important;gap:8px!important;margin:0!important;padding:0!important}.page-scroll-controls button{box-sizing:border-box!important;width:42px!important;height:42px!important;min-width:42px!important;min-height:42px!important;max-width:42px!important;max-height:42px!important;display:grid!important;place-items:center!important;padding:0!important;border:1px solid #4a7044!important;border-radius:0!important;background:#0a140eef!important;color:#9bff45!important;font:700 24px/1 Rajdhani,sans-serif!important;box-shadow:0 5px 22px #0007!important;cursor:pointer!important;backdrop-filter:blur(10px);transition:background .18s,border-color .18s,color .18s,transform .18s}.page-scroll-controls button:hover{background:#9bff45!important;color:#071007!important;border-color:#9bff45!important;transform:translateY(-2px)}.page-scroll-controls button:focus-visible{outline:2px solid #9bff45!important;outline-offset:3px}.page-scroll-controls.is-content-overlap,.page-scroll-controls.is-ad-overlap{opacity:0!important;visibility:hidden!important;pointer-events:none!important}#zombcash-floating-assistant.zfa-content-overlap,#zombcash-floating-assistant.zfa-ad-overlap{pointer-events:none!important}#zombcash-floating-assistant.zfa-content-overlap .zfa-launch,#zombcash-floating-assistant.zfa-ad-overlap .zfa-launch{opacity:0!important;visibility:hidden!important;pointer-events:none!important}@media(min-width:761px){#zombcash-floating-assistant{right:max(92px,calc(env(safe-area-inset-right) + 86px))!important}}@media(max-width:760px){.page-scroll-controls{opacity:0!important;visibility:hidden!important;pointer-events:none!important;right:10px!important;bottom:14px!important}.page-scroll-controls.is-visible{opacity:1!important;visibility:visible!important;pointer-events:auto!important}.page-scroll-controls.is-ad-overlap,.page-scroll-controls.is-content-overlap{opacity:0!important;visibility:hidden!important;pointer-events:none!important}#zombcash-floating-assistant.zfa-content-overlap .zfa-launch{opacity:0!important;visibility:hidden!important;pointer-events:none!important}#zombcash-floating-assistant.zfa-ad-overlap .zfa-launch{opacity:0!important;visibility:hidden!important;pointer-events:none!important}.page-scroll-controls button{width:38px!important;height:38px!important;min-width:38px!important;min-height:38px!important;max-width:38px!important;max-height:38px!important;font-size:22px!important}}';
      document.head.appendChild(style);
    }
  };
  ensurePageScrollControls();
  // On mobile, keep fixed scroll controls out of the initial viewport so they
  // cannot cover the first ad or page content. Reveal them after the user scrolls.
  const updateScrollControlsVisibility = () => {
    const controls = document.querySelector('.page-scroll-controls');
    if (!controls) return;
    const mobile = window.matchMedia('(max-width: 760px)').matches;
    const showControls = mobile && window.scrollY > 220;
    const assistant = document.getElementById('zombcash-floating-assistant');
    const assistantLauncher = assistant && assistant.querySelector('.zfa-launch');
    const adSelectors = '.zc-adsterra-section, .outbreak-ad-unit, .arcade-ad-unit, .gallery-ad-unit, .field-manual-ad, .maker-ad-unit, .aads-ad-section, .zsh-shared-ad, aside[aria-label="Advertisement"], #frame, [data-aa], [id^="frame-"]';
    const visibleRect = (element) => {
      if (!element || element.getClientRects().length === 0) return null;
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 ? rect : null;
    };
    const overlaps = (a, b) => Boolean(a && b &&
      a.left < b.right && a.right > b.left &&
      a.top < b.bottom && a.bottom > b.top);
    const adRects = Array.from(document.querySelectorAll(adSelectors))
      .map(node => ({ node, rect: visibleRect(node) }))
      .filter(item => item.rect);
    const controlsRect = visibleRect(controls);
    const controlsOverlapAd = (!mobile || window.scrollY > 220) &&
      adRects.some(item => !item.node.contains(controls) && overlaps(controlsRect, item.rect));
    const gameRects = Array.from(document.querySelectorAll(
      'iframe, canvas, .leaderboard, .player-progress, .leaderboard-card, .player-progress-grid'
    )).map(node => ({ node, rect: visibleRect(node) })).filter(item => item.rect);
    const controlsOverlapGame = gameRects.some(item =>
      !item.node.contains(controls) && overlaps(controlsRect, item.rect)
    );
    const assistantRect = visibleRect(assistantLauncher);
    const assistantOverlapAd = adRects.some(item =>
      !item.node.contains(assistantLauncher) && overlaps(assistantRect, item.rect)
    );
    let assistantOverlapsContent = false;
    if (assistant && assistantRect) {
      const exclusionSelector = 'header, nav, footer, .page-scroll-controls, #zombcash-floating-assistant, .zc-adsterra-section, .zsh-shared-ad, .outbreak-ad-unit, [data-aa], [id^="frame-"]';
      const contentRects = Array.from(document.querySelectorAll(
        'iframe, img, picture, video, canvas, button, [role="button"], input, select, textarea, .leaderboard, .player-progress, .leaderboard-card, .player-progress-grid'
      )).filter(target => !assistant.contains(target) && !target.closest(exclusionSelector))
        .map(node => visibleRect(node)).filter(Boolean);
      assistantOverlapsContent = contentRects.some(rect => overlaps(assistantRect, rect));
    }

    // Complete every geometry read before changing classes. This avoids
    // invalidating layout between getBoundingClientRect() calls.
    controls.classList.toggle('is-visible', showControls);
    controls.classList.toggle('is-ad-overlap', controlsOverlapAd);
    controls.classList.toggle('is-content-overlap', controlsOverlapGame);
    if (assistant) {
      assistant.classList.toggle('zfa-ad-overlap', assistantOverlapAd);
      assistant.classList.toggle('zfa-content-overlap', assistantOverlapsContent);
    }
  };
  let scrollControlsUpdateFrame = 0;
  const scheduleScrollControlsVisibilityUpdate = () => {
    if (scrollControlsUpdateFrame) return;
    scrollControlsUpdateFrame = window.requestAnimationFrame(() => {
      scrollControlsUpdateFrame = 0;
      updateScrollControlsVisibility();
    });
  };
  if (!window.__zshScrollControlsVisibilityBound) {
    window.__zshScrollControlsVisibilityBound = true;
    window.addEventListener('scroll', scheduleScrollControlsVisibilityUpdate, {passive:true});
    window.addEventListener('resize', scheduleScrollControlsVisibilityUpdate, {passive:true});
    window.addEventListener('load', scheduleScrollControlsVisibilityUpdate, {once:true});
    const adObserver = new MutationObserver(scheduleScrollControlsVisibilityUpdate);
    adObserver.observe(document.body, {childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});
    scheduleScrollControlsVisibilityUpdate();
  }

  // Load the shared site assistant.
  const assistantScript = document.createElement('script');
  assistantScript.src = '/site-assistant.js?v=assistant-mobile-clear-20261027-1';
  assistantScript.defer = true;
  document.head.append(assistantScript);

  // language.js creates the switcher after DOMContentLoaded; place it in the same fixed slot.
  const moveLanguage = () => {
    const language = document.querySelector('.language-switcher');
    const slot = header.querySelector('.zsh-language-slot');
    if (language && slot && language.parentElement !== slot) slot.append(language);
  };
  moveLanguage();
  new MutationObserver(moveLanguage).observe(document.body, {childList:true,subtree:true});
})();

/* Shared page-level visit counters, loaded after the common navigation shell. */
(() => {
  if (new URLSearchParams(location.search).get('arcadeSnake') === '1') return;
  if (document.querySelector('script[data-zsh-page-footprint]')) return;
  const script = document.createElement('script');
  script.src = '/page-footprint.js?v=20261026-1';
  script.defer = true;
  script.dataset.zshPageFootprint = 'true';
  document.head.appendChild(script);
})();

/* Shared About link: visible from every page without crowding the main navigation. */
(() => {
  const localeCandidate = (location.pathname.split('/').filter(Boolean)[0] || 'en');
  const queryLocale = new URLSearchParams(location.search).get('lang');
  const supportedLocales = ['de','fr','it','ja','zh-CN','ru','tr','hi'];
  const locale = supportedLocales.includes(localeCandidate) ? localeCandidate : (supportedLocales.includes(queryLocale) ? queryLocale : 'en');
  const labels = {
    en: ['ABOUT & EDITORIAL POLICY','Independent community project','FOLLOW THE OUTBREAK'],
    de: ['ÜBER UNS & REDAKTIONSRICHTLINIEN','Unabhängiges Community-Projekt','DEM AUSBRUCH FOLGEN'],
    fr: ['À PROPOS & POLITIQUE ÉDITORIALE','Projet communautaire indépendant','SUIVRE L’ÉPIDÉMIE'],
    it: ['CHI SIAMO & POLITICA EDITORIALE','Progetto comunitario indipendente','SEGUI L’EPIDEMIA'],
    ja: ['概要・編集方針','独立したコミュニティプロジェクト','アウトブレイクをフォロー'],
    'zh-CN': ['关于我们与编辑政策','独立社区项目','关注疫情动态'],
    ru: ['О ПРОЕКТЕ И РЕДАКЦИОННОЙ ПОЛИТИКЕ','Независимый проект сообщества','СЛЕДИТЬ ЗА ВСПЫШКОЙ'],
    tr: ['HAKKIMIZDA VE YAYIN POLİTİKASI','Bağımsız topluluk projesi','SALGINI TAKİP ET'],
    hi: ['हमारे बारे में और संपादकीय नीति','स्वतंत्र समुदाय परियोजना','आउटब्रेक को फ़ॉलो करें']
  };
  const addAboutFooter = () => {
    if (!document.body || document.getElementById('zsh-about-footer')) return;
    const copy = labels[locale] || labels.en;
    const footer = document.createElement('footer');
    footer.id = 'zsh-about-footer';
    const aboutHref = locale === 'en' ? '/about.html' : '/' + locale + '/about.html';
    footer.innerHTML = '<div class="zsh-footer-about"><a href="' + aboutHref + '">' + copy[0] + '</a><span>ZombieCash · ' + copy[1] + '</span></div>' +
      '<nav class="zsh-footer-social" aria-label="' + copy[2] + '"><span class="zsh-footer-social-label">' + copy[2] + '</span>' +
      '<a href="https://discord.gg/9spZhHMhfQ" target="_blank" rel="noopener noreferrer" aria-label="ZombieCash on Discord">DISCORD</a>' +
      '<a href="https://www.pinterest.com/ZOMBCASH/" target="_blank" rel="noopener noreferrer" aria-label="ZombieCash on Pinterest">PINTEREST</a>' +
      '<a href="https://bsky.app/profile/zombcash.bsky.social" target="_blank" rel="noopener noreferrer" aria-label="ZombieCash on Bluesky">BLUESKY</a>' +
      '<a class="zsh-footer-line" href="https://line.me/R/ti/p/%40022khlio" target="_blank" rel="noopener noreferrer" aria-label="Add ZombieCash on LINE">LINE</a></nav>';
    const style = document.createElement('style');
    style.id = 'zsh-about-footer-style';
    style.textContent = '#zsh-about-footer{box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px;width:100%;max-width:100%;margin:36px 0 0;padding:18px clamp(16px,4vw,48px);border-top:1px solid #9bff4533;background:#050907;color:#8e9d8d;font:500 12px/1.5 Rajdhani,Arial,sans-serif}#zsh-about-footer .zsh-footer-about{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}#zsh-about-footer a{color:#b8f992;text-decoration:none;font:700 10px/1.5 Orbitron,Arial,sans-serif;letter-spacing:.04em}#zsh-about-footer a:hover{color:#9bff45;text-decoration:underline}#zsh-about-footer span{color:#718071}#zsh-about-footer .zsh-footer-social{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}#zsh-about-footer .zsh-footer-social-label{color:#718071;font:700 9px/1.5 Orbitron,Arial,sans-serif;letter-spacing:.08em}#zsh-about-footer .zsh-footer-social a{padding:5px 8px;border:1px solid #9bff4533;border-radius:2px;background:#09110c;font-size:9px;letter-spacing:.06em}#zsh-about-footer .zsh-footer-social .zsh-footer-line{border-color:#365c42;background:#101b16;color:#b8f992}#zsh-about-footer .zsh-footer-social .zsh-footer-line:hover{border-color:#9bff45;background:#14251a;color:#d4ffc0}#zsh-about-footer .zsh-footer-social a:hover{border-color:#9bff45;background:#101b12}@media(max-width:600px){#zsh-about-footer{flex-direction:column;align-items:flex-start;padding:16px}#zsh-about-footer .zsh-footer-social{gap:8px}}';
    document.head.appendChild(style);
    document.body.appendChild(footer);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addAboutFooter, {once:true});
  else addAboutFooter();
})();


// Shared global visitor footprint for every non-home page.
// This is a site-wide total, separate from any page-specific analytics card.
(() => {
  'use strict';
  const api = 'https://zombcash-bot.fadehost.app/api/visits';
  const addFootprint = () => {
    if (!document.body || location.pathname === '/' || location.pathname === '/index.html' ||
        document.getElementById('zsh-global-footprint') ||
        document.querySelector('[data-zombcash-global-footprint]')) return;
    const section = document.createElement('section');
    section.id = 'zsh-global-footprint';
    section.setAttribute('data-zombcash-global-footprint', 'true');
    const footprintLang = (document.documentElement.lang || 'en').toLowerCase();
    const footprintCopy = {
      en: ['GLOBAL OUTBREAK FOOTPRINT', 'ALL-TIME VISITORS', "TODAY'S VISITORS", 'ONLINE NOW', 'CONNECTING TO THE OUTBREAK…', 'UTC DAY · UPDATED'],
      de: ['GLOBALE AUSBRUCHSÜBERSICHT', 'BESUCHER INSGESAMT', 'BESUCHER HEUTE', 'JETZT ONLINE', 'VERBINDUNG ZUM AUSBRUCH…', 'UTC-TAG · AKTUALISIERT'],
      fr: ['BILAN MONDIAL DE L’ÉPIDÉMIE', 'VISITEURS AU TOTAL', 'VISITEURS AUJOURD’HUI', 'EN LIGNE', 'CONNEXION À L’ÉPIDÉMIE…', 'JOUR UTC · MIS À JOUR'],
      it: ['QUADRO GLOBALE DELL’EPIDEMIA', 'VISITATORI TOTALI', 'VISITATORI DI OGGI', 'ONLINE ORA', 'CONNESSIONE ALL’EPIDEMIA…', 'GIORNO UTC · AGGIORNATO'],
      ja: ['世界のアウトブレイク状況', '累計訪問者数', '本日の訪問者数', '現在オンライン', 'アウトブレイクに接続中…', 'UTC日付 · 更新'],
      'zh-cn': ['全球疫情动态', '累计访客', '今日访客', '当前在线', '正在连接疫情网络…', 'UTC日期 · 更新'],
      tr: ['KÜRESEL SALGIN DURUMU', 'TOPLAM ZİYARETÇİ', 'BUGÜNKÜ ZİYARETÇİLER', 'ŞU AN ÇEVRİMİÇİ', 'SALGIN AĞINA BAĞLANILIYOR…', 'UTC GÜNÜ · GÜNCELLENDİ'],
      hi: ['वैश्विक प्रकोप स्थिति', 'कुल आगंतुक', 'आज के आगंतुक', 'अभी ऑनलाइन', 'प्रकोप नेटवर्क से जुड़ रहा है…', 'UTC दिन · अपडेट'],
      ru: ['ГЛОБАЛЬНАЯ СВОДКА ВСПЫШКИ', 'ВСЕГО ПОСЕТИТЕЛЕЙ', 'ПОСЕТИТЕЛЕЙ СЕГОДНЯ', 'СЕЙЧАС ОНЛАЙН', 'ПОДКЛЮЧЕНИЕ К СЕТИ…', 'ДЕНЬ UTC · ОБНОВЛЕНО']
    };
    const footprintText = footprintCopy[footprintLang] || footprintCopy[footprintLang.split('-')[0]] || footprintCopy.en;
    section.setAttribute('aria-label', footprintText[0]);
    section.innerHTML = '<div class="zsh-global-footprint-inner"><div class="zsh-global-footprint-heading"><span class="zsh-global-pulse" aria-hidden="true"></span><span>' + footprintText[0] + '</span></div><div class="zsh-global-footprint-stats"><div><small>' + footprintText[1] + '</small><strong id="zsh-global-total">—</strong></div><div><small>' + footprintText[2] + '</small><strong id="zsh-global-today">—</strong></div><div><small>' + footprintText[3] + '</small><strong id="zsh-global-online">—</strong></div></div><p id="zsh-global-updated">' + footprintText[4] + '</p></div>';
    const style = document.createElement('style');
    style.id = 'zsh-global-footprint-style';
    style.textContent = '#zsh-global-footprint{box-sizing:border-box;width:100%;max-width:100%;margin:30px auto 18px;padding:18px clamp(14px,4vw,48px);background:linear-gradient(110deg,#07100b,#080d0c 58%,#080b11);border-top:1px solid #9bff4538;border-bottom:1px solid #9bff4524;color:#d5e6d0;overflow:hidden}#zsh-global-footprint *{box-sizing:border-box}#zsh-global-footprint .zsh-global-footprint-inner{width:100%;max-width:1180px;margin:0 auto}#zsh-global-footprint .zsh-global-footprint-heading{display:flex;align-items:center;gap:9px;margin-bottom:14px;color:#9bff45;font:700 10px/1.5 Orbitron,Arial,sans-serif;letter-spacing:.1em}#zsh-global-footprint .zsh-global-pulse{width:7px;height:7px;flex:0 0 7px;border-radius:50%;background:#9bff45;box-shadow:0 0 10px #9bff45;animation:zshGlobalPulse 1.8s ease-in-out infinite}@keyframes zshGlobalPulse{50%{opacity:.45;box-shadow:0 0 3px #9bff45}}#zsh-global-footprint .zsh-global-footprint-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}#zsh-global-footprint .zsh-global-footprint-stats>div{min-width:0;padding:12px 14px;border:1px solid #9bff4524;background:#03080680}#zsh-global-footprint small{display:block;color:#849384;font:600 9px/1.5 Orbitron,Arial,sans-serif;letter-spacing:.05em}#zsh-global-footprint strong{display:block;margin-top:5px;color:#9bff45;font:700 clamp(20px,3vw,28px)/1.1 Orbitron,Arial,sans-serif;font-variant-numeric:tabular-nums}#zsh-global-footprint p{margin:10px 0 0;color:#657565;font:500 9px/1.5 Orbitron,Arial,sans-serif;letter-spacing:.06em}@media(max-width:520px){#zsh-global-footprint{margin:22px auto 14px;padding:14px 10px}#zsh-global-footprint .zsh-global-footprint-stats{gap:6px}#zsh-global-footprint .zsh-global-footprint-stats>div{padding:10px 7px}#zsh-global-footprint small{font-size:7px;letter-spacing:0}#zsh-global-footprint strong{font-size:18px}}';
    document.head.appendChild(style);
    const footer = document.getElementById('zsh-about-footer') || document.querySelector('body > footer, body footer');
    if (footer && footer.parentNode) footer.parentNode.insertBefore(section, footer);
    else document.body.appendChild(section);
    const render = data => {
      const total = document.getElementById('zsh-global-total');
      const today = document.getElementById('zsh-global-today');
      const online = document.getElementById('zsh-global-online');
      const updated = document.getElementById('zsh-global-updated');
      if (total && Number.isFinite(Number(data.total))) total.textContent = Number(data.total).toLocaleString();
      if (today && Number.isFinite(Number(data.today))) today.textContent = Number(data.today).toLocaleString();
      if (online && Number.isFinite(Number(data.online))) online.textContent = Number(data.online).toLocaleString();
      if (updated) updated.textContent = footprintText[5] + ' ' + new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
    };
    const refresh = () => fetch(api, {cache:'no-store',signal:AbortSignal.timeout(10000)}).then(response => {
      if (!response.ok) throw new Error('stats unavailable');
      return response.json();
    }).then(render).catch(() => {
      const updated = document.getElementById('zsh-global-updated');
      if (updated) {
        const unavailable = {
          en: 'VISITOR STATS TEMPORARILY UNAVAILABLE',
          de: 'BESUCHERSTATISTIK VORÜBERGEHEND NICHT VERFÜGBAR',
          fr: 'STATISTIQUES DES VISITEURS TEMPORAIREMENT INDISPONIBLES',
          it: 'STATISTICHE DEI VISITATORI TEMPORANEAMENTE NON DISPONIBILI',
          ja: '訪問者統計は一時的に利用できません',
          'zh-cn': '访客统计暂时不可用',
          tr: 'ZİYARETÇİ İSTATİSTİKLERİ GEÇİCİ OLARAK KULLANILAMIYOR',
          hi: 'आगंतुक आँकड़े अस्थायी रूप से उपलब्ध नहीं हैं',
          ru: 'Статистика посетителей временно недоступна'
        };
        updated.textContent = unavailable[footprintLang] || unavailable[footprintLang.split('-')[0]] || unavailable.en;
      }
    });
    refresh();
    window.setInterval(refresh, 20000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addFootprint, {once:true});
  else addFootprint();

  // GA4 action tracking: measure meaningful navigation and acquisition clicks.
  // These events are sent to GA4; mark selected events as key events in GA4 Admin.
  if (new URLSearchParams(location.search).get('arcadeSnake') !== '1' && !window.__zombcashConversionTrackingLoaded) {
    window.__zombcashConversionTrackingLoaded = true;
    document.addEventListener('click', function(event) {
      const target = event.target && event.target.closest ? event.target.closest('a,button,[role="button"]') : null;
      if (!target || typeof window.gtag !== 'function') return;
      const href = target.getAttribute('href') || target.dataset.href || '';
      let url = null;
      try { if (href) url = new URL(href, location.href); } catch (_) {}
      const text = (target.innerText || target.getAttribute('aria-label') || target.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 120);
      const domain = url ? url.hostname.toLowerCase() : '';
      const path = url ? url.pathname.toLowerCase() : '';
      const params = {
        link_url: url ? url.href.slice(0, 500) : '',
        link_text: text,
        link_domain: domain,
        page_path: location.pathname
      };
      const isTelegram = /(^|\.)t\.me$|(^|\.)telegram\.me$/.test(domain) || /telegram/i.test(text);
      const isX = /(^|\.)x\.com$|(^|\.)twitter\.com$/.test(domain) || /\b(x community|follow on x|twitter)\b/i.test(text);
      const isTokenMarket = /pump\.fun$|dexscreener\.com$|jup\.ag$/.test(domain) || /buy zombcash|view token|open on dex/i.test(text);
      const isLogin = /zsh-login-button|telegram-login/i.test(String(target.className || '') + ' ' + text) || /login with telegram|register|join the survivors/i.test(text);
      if (isLogin) {
        window.gtag('event', 'telegram_login_click', Object.assign({cta_type:'login'}, params));
      } else if (isTelegram) {
        window.gtag('event', 'telegram_community_click', params);
      } else if (isX) {
        window.gtag('event', 'x_community_click', params);
      } else if (isTokenMarket) {
        window.gtag('event', 'token_market_click', params);
      } else if (/zombie-maker\.html/.test(path) || /zombie maker/i.test(text)) {
        window.gtag('event', 'zombie_maker_open', params);
      } else if (/arcade\.html|survivor-hub\.html|survivor-challenge/i.test(path) || /\b(play|launch|start game)\b/i.test(text)) {
        window.gtag('event', 'game_open', params);
      } else if (url && url.origin !== location.origin) {
        window.gtag('event', 'outbound_click', params);
      }
    }, {capture:true, passive:true});
  }
  // Keep the shared language menu inside the viewport on phones and tablets.
  // This runs at document bubble phase, after language.js toggles and positions the menu.
  if (!window.__zombcashLanguageMenuClampBound) {
    window.__zombcashLanguageMenuClampBound = true;
    document.addEventListener('click', function(event) {
      const trigger = event.target && event.target.closest ? event.target.closest('.language-trigger') : null;
      if (!trigger || !window.matchMedia || !window.matchMedia('(max-width:900px)').matches) return;
      const switcher = trigger.closest('.language-switcher');
      const menu = switcher && switcher.querySelector('.language-menu') || document.querySelector('.language-menu');
      if (!menu || menu.hidden) return;
      const rect = trigger.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
      const menuWidth = Math.min(180, Math.max(120, viewportWidth - 20));
      const left = Math.max(10, Math.min(rect.right - menuWidth, viewportWidth - menuWidth - 10));
      const set = (name, value) => menu.style.setProperty(name, value, 'important');
      set('position', 'fixed');
      set('top', Math.max(8, Math.min(rect.bottom + 7, window.innerHeight - menu.offsetHeight - 10)) + 'px');
      set('left', left + 'px');
      set('right', 'auto');
      set('width', menuWidth + 'px');
      set('max-width', 'calc(100vw - 20px)');
      set('box-sizing', 'border-box');
      set('z-index', '10050');
      menu.querySelectorAll('.language-option').forEach(option => {
        option.style.setProperty('white-space', 'normal', 'important');
        option.style.setProperty('overflow-wrap', 'anywhere', 'important');
      });
    }, { passive: true });
  }
  // Localized THE MERIDIAN OF ASH editions reuse canonical artwork for the prologue and chapters 1–46.
  // English chapter pages remain untouched.
  try {
    const pathParts = location.pathname.split('/').filter(Boolean);
    const locale = pathParts[0];
    const supportedBookLocales = ['ru','de','fr','it','ja','zh-CN','tr','hi'];
    if (supportedBookLocales.includes(locale) && pathParts[1] && pathParts[1].startsWith('the-meridian-of-ash')) {
      const file = location.pathname.split('/').pop();
      const altLead = {
        ru: 'Иллюстрация к',
        de: 'Illustration zu',
        fr: 'Illustration du',
        it: 'Illustrazione del',
        ja: '挿絵：',
        'zh-CN': '章节插图：',
        tr: 'Bölüm illüstrasyonu:',
        hi: 'अध्याय का चित्र:'
      }[locale] || 'Illustration:';
      const styleId = 'meridian-localized-art-style';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = '.meridian-localized-art{margin:22px 0 30px;padding:10px;border:1px solid #2a343d;border-radius:14px;background:#0b1116}.meridian-localized-art img{display:block;width:100%;max-height:560px;object-fit:contain;border-radius:8px;filter:saturate(.78) contrast(1.04)}.meridian-localized-cover{display:block;width:min(100%,520px);max-height:560px;object-fit:contain;margin:22px auto 8px;border:1px solid #2a343d;border-radius:12px;filter:saturate(.78) contrast(1.04)}@media(max-width:640px){.meridian-localized-art{margin:16px 0 22px;padding:6px}.meridian-localized-art img{max-height:420px}.meridian-localized-cover{max-height:430px}}';
        document.head.appendChild(style);
      }
      if (file === 'the-meridian-of-ash.html') {
        const hero = document.querySelector('.hero');
        if (hero && !hero.querySelector('.meridian-localized-cover')) {
          const img = document.createElement('img');
          img.className = 'meridian-localized-cover';
          img.src = '/assets/images/meridian-of-ash-cover.png';
          img.alt = 'THE MERIDIAN OF ASH — Book I';
          img.loading = 'eager';
          img.decoding = 'async';
          const heading = hero.querySelector('h1');
          (heading || hero.lastElementChild || hero).insertAdjacentElement(heading ? 'afterend' : 'beforeend', img);
        }
      } else {
        const match = file.match(/^the-meridian-of-ash-chapter-([0-9]{2})[.]html$/);
        const isPrologue = file === 'the-meridian-of-ash-prologue.html';
        const chapterNumber = match ? Number(match[1]) : 0;
        const assets = isPrologue ? ['prologue.webp'] : chapterNumber === 1
          ? ['chapter-01.webp', 'chapter-01-before-the-sirens.webp']
          : chapterNumber === 33
            ? ['chapter-33-zombie-lab-task-board.webp', 'chapter-33-server-panel.webp']
            : match && chapterNumber <= 46 ? ['chapter-' + match[1] + '.webp'] : [];
        const article = document.querySelector('article.copy, .copy');
        if (assets.length && article && !article.parentElement.querySelector('.meridian-localized-art')) {
          const heading = document.querySelector('.reader h1, main h1');
          const captions = {
            ru: {1: ['До сирен лаборатория ещё казалась местом, где можно заниматься обычной работой.', 'Первое предупреждение было настолько незначительным, что его приняли за поломку кофемашины.'], 33: ['Первая доска заданий Zombie Lab превращает обсерваторию в центр координации полезной работы.', 'Команда проверяет серверную панель и распределяет задачи лаборатории.']},
            de: {1: ['Vor den Sirenen wirkte das Labor noch wie ein Ort für ganz normale Arbeit.', 'Das erste Warnsignal war so klein, dass man es für eine defekte Kaffeemaschine hielt.'], 33: ['Die erste Zombie-Lab-Aufgabentafel macht das Observatorium zu einer Zentrale für koordinierte Arbeit.', 'Das Team prüft das Serverpanel und organisiert die Aufgaben des Labors.']},
            fr: {1: ['Avant les sirènes, le laboratoire semblait encore être un lieu de travail ordinaire.', 'Le premier avertissement était si discret qu’on l’a pris pour une panne de la machine à café.'], 33: ['Le premier tableau des tâches de Zombie Lab transforme l’observatoire en centre de coordination.', 'L’équipe vérifie le panneau serveur et organise les tâches du laboratoire.']},
            it: {1: ['Prima delle sirene, il laboratorio sembrava ancora un normale luogo di lavoro.', 'Il primo avvertimento era così lieve da sembrare un guasto alla macchina del caffè.'], 33: ['La prima bacheca delle attività di Zombie Lab trasforma l’osservatorio in un centro operativo.', 'La squadra controlla il pannello server e organizza le attività del laboratorio.']},
            ja: {1: ['サイレンが鳴る前、研究所はまだ普通に働ける場所に見えていた。', '最初の警告は小さく、コーヒーメーカーの故障として片づけられた。'], 33: ['最初のゾンビラボ作業ボードが、観測所を共同作業の司令拠点へと変える。', 'チームはサーバーパネルを確認し、研究所の任務を整理する。']},
            'zh-CN': {1: ['警报响起之前，实验室看起来仍像一个可以正常工作的地方。', '最初的警告微不足道，以至于被当成了咖啡机故障。'], 33: ['第一块僵尸实验室任务板让天文台变成了协同工作的指挥中心。', '团队检查服务器面板并安排实验室任务。']},
            tr: {1: ['Sirenden önce laboratuvar hâlâ sıradan işlerin yapılabildiği bir yer gibi görünüyordu.', 'İlk uyarı, bozuk bir kahve makinesi sanılacak kadar küçüktü.'], 33: ['İlk Zombie Lab görev panosu gözlemevini ortak çalışmaların koordinasyon merkezine dönüştürür.', 'Ekip sunucu panelini kontrol eder ve laboratuvar görevlerini düzenler.']},
            hi: {1: ['सायरन बजने से पहले प्रयोगशाला अब भी सामान्य काम की जगह लगती थी।', 'पहली चेतावनी इतनी मामूली थी कि उसे कॉफी मशीन की खराबी समझ लिया गया।'], 33: ['पहला ज़ॉम्बी लैब टास्क बोर्ड वेधशाला को साझा काम के समन्वय केंद्र में बदल देता है।', 'टीम सर्वर पैनल की जाँच करती है और प्रयोगशाला के काम बाँटती है।']}
          };
          assets.forEach((asset, index) => {
            const figure = document.createElement('figure');
            figure.className = 'meridian-localized-art';
            const img = document.createElement('img');
            img.src = '/assets/images/meridian-of-ash/' + asset;
            img.alt = altLead + ' ' + ((heading && heading.textContent.trim()) || 'THE MERIDIAN OF ASH');
            img.loading = index === 0 ? 'eager' : 'lazy';
            img.decoding = 'async';
            figure.appendChild(img);
            const caption = captions[locale] && captions[locale][chapterNumber] && captions[locale][chapterNumber][index];
            if (caption) { const figcaption = document.createElement('figcaption'); figcaption.textContent = caption; figure.appendChild(figcaption); }
            article.parentElement.insertBefore(figure, article);
          });
        }
      }
    }
  } catch (error) {
    console.warn('[ZombieCash] Localized book illustration skipped:', error);
  }

  // Meridian reader toolbar: persistent chapter navigation on book pages only.
  try {
    const pathParts = location.pathname.split('/').filter(Boolean);
    const locales = ['de','fr','it','ja','zh-CN','ru','tr','hi'];
    const locale = pathParts.length && locales.includes(pathParts[0]) ? pathParts[0] : 'en';
    const prefix = locale === 'en' ? '/' : '/' + locale + '/';
    const currentFile = (pathParts.length && locales.includes(pathParts[0]) ? pathParts[1] : pathParts[0]) || 'index.html';
    // Show saved reading progress on localized book landing pages too.
    if (locale !== 'en' && currentFile === 'the-meridian-of-ash.html') {
      try {
        const saved = JSON.parse(localStorage.getItem('meridian-reading-progress-v1') || 'null');
        if (saved && Number.isInteger(saved.chapter) && (saved.isPrologue || (saved.chapter >= 1 && saved.chapter <= 46))) {
          const hero = document.querySelector('main .hero');
          if (hero && !document.querySelector('.meridian-resume')) {
            const resumeLabels = {
              en:{title:'Continue reading',prologue:'Resume Prologue →',chapter:n=>'Resume Chapter '+n+' →'},
              de:{title:'Weiterlesen',prologue:'Prolog fortsetzen →',chapter:n=>'Kapitel '+n+' fortsetzen →'},
              fr:{title:'Reprendre la lecture',prologue:'Reprendre le prologue →',chapter:n=>'Reprendre le chapitre '+n+' →'},
              it:{title:'Continua la lettura',prologue:'Riprendi il prologo →',chapter:n=>'Riprendi il capitolo '+n+' →'},
              ja:{title:'読書を続ける',prologue:'序章を再開 →',chapter:n=>'第'+n+'章を再開 →'},
              'zh-CN':{title:'继续阅读',prologue:'继续序章 →',chapter:n=>'继续第'+n+'章 →'},
              ru:{title:'Продолжить чтение',prologue:'Продолжить пролог →',chapter:n=>'Продолжить главу '+n+' →'},
              tr:{title:'Okumaya devam et',prologue:'Önsöze devam et →',chapter:n=>n+'. bölüme devam et →'},
              hi:{title:'पढ़ना जारी रखें',prologue:'प्रस्तावना जारी रखें →',chapter:n=>'अध्याय '+n+' जारी रखें →'}
            };
            const labels=resumeLabels[locale]||resumeLabels.en;
            const card=document.createElement('section');card.className='meridian-resume';
            const copy=document.createElement('div');
            const heading=document.createElement('strong');heading.textContent=labels.title;
            const detail=document.createElement('small');detail.textContent=(saved.title|| (saved.isPrologue?'Prologue':'Chapter '+saved.chapter))+' · '+Math.max(0,Math.min(100,saved.percent||0))+'%';
            const track=document.createElement('div');track.className='meridian-resume-track';
            const fill=document.createElement('span');fill.style.width=Math.max(0,Math.min(100,saved.percent||0))+'%';track.append(fill);copy.append(heading,detail,track);
            const link=document.createElement('a');
            const savedPath=typeof saved.url==='string'&&/^\/(?:[a-z]{2}(?:-[A-Z]{2})?\/)?the-meridian-of-ash-(?:prologue|chapter-\d{2})\.html$/.test(saved.url)&&(!saved.isPrologue?saved.url.endsWith('chapter-'+String(saved.chapter).padStart(2,'0')+'.html'):saved.url.endsWith('prologue.html'))?saved.url:null;
            link.href=savedPath||(saved.isPrologue?prefix+'the-meridian-of-ash-prologue.html':prefix+'the-meridian-of-ash-chapter-'+String(saved.chapter).padStart(2,'0')+'.html');
            link.textContent=saved.isPrologue?labels.prologue:labels.chapter(saved.chapter);card.append(copy,link);hero.insertAdjacentElement('afterend',card);
            const style=document.createElement('style');style.textContent='.meridian-resume{display:flex;align-items:center;justify-content:space-between;gap:18px;margin:18px 0;padding:14px 16px;border:1px solid #52645a;border-radius:10px;background:#111a16;color:#e0e8e2}.meridian-resume>div{min-width:0;flex:1}.meridian-resume strong,.meridian-resume small{display:block}.meridian-resume small{color:#aab8b0;margin-top:4px}.meridian-resume-track{height:3px;background:#29352e;margin-top:9px;overflow:hidden}.meridian-resume-track span{display:block;height:100%;background:#a6bcae}.meridian-resume a{display:inline-block;color:#dce8df;text-decoration:none;border:1px solid #52645a;border-radius:7px;padding:9px 12px;white-space:nowrap}@media(max-width:540px){.meridian-resume{align-items:flex-start;flex-direction:column}.meridian-resume a{white-space:normal}}';document.head.appendChild(style);
          }
        }
      } catch (_) {}
    }
    const chapterMatch = currentFile.match(/^the-meridian-of-ash-chapter-([0-9]{2})\.html$/);
    const isPrologue = currentFile === 'the-meridian-of-ash-prologue.html';
    // Localized novel pages were missing reading-progress persistence. Track only
    // localized Meridian pages here; English pages keep their existing page scripts.
    if (locale !== 'en' && (chapterMatch || isPrologue)) {
      const progressKey = 'meridian-reading-progress-v1';
      const chapterNumber = chapterMatch ? Number(chapterMatch[1]) : 1;
      const progressTitle = document.querySelector('h1')?.textContent?.trim() || (isPrologue ? 'Prologue' : 'Chapter ' + chapterNumber);
      const progressBar = document.querySelector('.mrt-progress span');
      let progressTicking = false;
      const saveProgress = () => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const percent = maxScroll > 0 ? Math.min(100, Math.max(0, Math.round(window.scrollY / maxScroll * 100))) : 100;
        if (progressBar) progressBar.style.width = (isPrologue ? 0 : Math.round(chapterNumber / 46 * 100)) + '%';
        try { localStorage.setItem(progressKey, JSON.stringify({chapter:chapterNumber,title:progressTitle,percent,url:location.pathname,updatedAt:Date.now(),isPrologue})); } catch (_) {}
        progressTicking = false;
      };
      window.addEventListener('scroll', () => { if (!progressTicking) { requestAnimationFrame(saveProgress); progressTicking = true; } }, {passive:true});
      window.addEventListener('resize', saveProgress);
      window.addEventListener('pageshow', saveProgress);
      saveProgress();
    }
    if (chapterMatch || isPrologue) {
      const chapter = chapterMatch ? Number(chapterMatch[1]) : 0;
      const copy = {
        en:{contents:'Contents',previous:'Previous',next:'Next',prologue:'Prologue',chapter:'Chapter',of:'of',close:'Hide reader navigation'},
        de:{contents:'Inhalt',previous:'Zurück',next:'Weiter',prologue:'Prolog',chapter:'Kapitel',of:'von',close:'Lesenavigation ausblenden'},
        fr:{contents:'Sommaire',previous:'Précédent',next:'Suivant',prologue:'Prologue',chapter:'Chapitre',of:'sur',close:'Masquer la navigation'},
        it:{contents:'Indice',previous:'Precedente',next:'Successivo',prologue:'Prologo',chapter:'Capitolo',of:'di',close:'Nascondi navigazione'},
        ja:{contents:'目次',previous:'前へ',next:'次へ',prologue:'序章',chapter:'章',of:'/',close:'読書ナビを隠す'},
        'zh-CN':{contents:'目录',previous:'上一章',next:'下一章',prologue:'序章',chapter:'第',of:'章 /',close:'隐藏阅读导航'},
        ru:{contents:'Содержание',previous:'Назад',next:'Далее',prologue:'Пролог',chapter:'Глава',of:'из',close:'Скрыть навигацию'},
        tr:{contents:'İçindekiler',previous:'Önceki',next:'Sonraki',prologue:'Önsöz',chapter:'Bölüm',of:'/',close:'Okuma gezinmesini gizle'},
        hi:{contents:'विषय-सूची',previous:'पिछला',next:'अगला',prologue:'प्रस्तावना',chapter:'अध्याय',of:'में से',close:'पाठ नेविगेशन छिपाएँ'}
      };
      const t = copy[locale] || copy.en;
      const book = prefix + 'the-meridian-of-ash.html';
      const prev = chapter === 0 ? book : chapter === 1 ? prefix+'the-meridian-of-ash-prologue.html' : prefix+`the-meridian-of-ash-chapter-${String(chapter-1).padStart(2,'0')}.html`;
      const next = chapter === 0 ? prefix+'the-meridian-of-ash-chapter-01.html' : chapter === 46 ? book : prefix+`the-meridian-of-ash-chapter-${String(chapter+1).padStart(2,'0')}.html`;
      const label = locale === 'zh-CN' ? (chapter ? `${t.chapter}${chapter}${t.of}46` : t.prologue) : (chapter ? `${t.chapter} ${chapter} ${t.of} 46` : t.prologue);
      const nav = document.createElement('nav'); nav.className='meridian-reader-toolbar'; nav.setAttribute('aria-label',t.contents+' — '+label);
      const previousLabel=chapter===0?t.contents:t.previous;
      const nextLabel=chapter===46?t.contents:t.next;
      const languageLabels={en:'Choose language',de:'Sprache auswählen',fr:'Choisir la langue',it:'Scegli la lingua',ja:'言語を選択', 'zh-CN':'选择语言',ru:'Выбрать язык',tr:'Dil seçin',hi:'भाषा चुनें'};
      const jumpLabels={en:'Jump to chapter',de:'Kapitel auswählen',fr:'Aller au chapitre',it:'Vai al capitolo',ja:'章へ移動','zh-CN':'跳转章节',ru:'Перейти к главе',tr:'Bölüme git',hi:'अध्याय पर जाएँ'};
      const chapterWord={en:'Chapter',de:'Kapitel',fr:'Chapitre',it:'Capitolo',ja:'第','zh-CN':'第',ru:'Глава',tr:'Bölüm',hi:'अध्याय'};
      const prologueWord={en:'Prologue',de:'Prolog',fr:'Prologue',it:'Prologo',ja:'序章','zh-CN':'序章',ru:'Пролог',tr:'Önsöz',hi:'प्रस्तावना'};
      const jump = document.createElement('select'); jump.className='mrt-jump'; jump.setAttribute('aria-label',jumpLabels[locale]||jumpLabels.en); jump.title=jumpLabels[locale]||jumpLabels.en;
      const prologueOption=document.createElement('option'); prologueOption.value='0'; prologueOption.textContent=prologueWord[locale]||prologueWord.en; jump.appendChild(prologueOption);
      for(let n=1;n<=46;n++){const option=document.createElement('option');option.value=String(n);option.textContent=locale==='zh-CN'||locale==='ja'?`${chapterWord[locale]}${n}`:`${chapterWord[locale]||chapterWord.en} ${n}`;jump.appendChild(option);}
      jump.value=String(chapter);
      nav.innerHTML = `<a class="mrt-prev" href="${prev}">← <span>${previousLabel}</span></a><a class="mrt-contents" href="${book}">▤ <span>${t.contents}</span></a><select class="mrt-language" aria-label="${languageLabels[locale]||languageLabels.en}" title="${languageLabels[locale]||languageLabels.en}"><option value="en">🇬🇧 English</option><option value="ru">🇷🇺 Русский</option><option value="de">🇩🇪 Deutsch</option><option value="fr">🇫🇷 Français</option><option value="it">🇮🇹 Italiano</option><option value="ja">🇯🇵 日本語</option><option value="zh-CN">🇨🇳 简体中文</option><option value="tr">🇹🇷 Türkçe</option><option value="hi">🇮🇳 हिन्दी</option></select><span class="mrt-progress-label">${label}</span><a class="mrt-next" href="${next}"><span>${nextLabel}</span> →</a><button class="mrt-hide" type="button" aria-label="${t.close}" title="${t.close}">×</button><input class="mrt-progress" type="range" min="0" max="47" step="0.001" value="${chapter}" aria-label="Book reading progress and chapter navigation" title="Drag to read or jump between chapters">`;
      const languageSelect=nav.querySelector('.mrt-language');
      languageSelect.value=locale;
      languageSelect.addEventListener('change',()=>{const selected=languageSelect.value;const target=selected==='en'?'/' : '/'+selected+'/';location.href=target+currentFile;});
      nav.insertBefore(jump,nav.querySelector('.mrt-progress-label'));
      jump.addEventListener('change',()=>{const target=Number(jump.value)===0?prefix+'the-meridian-of-ash-prologue.html':prefix+'the-meridian-of-ash-chapter-'+String(jump.value).padStart(2,'0')+'.html';location.href=target;});
      nav.addEventListener('keydown',event=>{if(event.target===jump||event.target===languageSelect)return;if(event.key==='ArrowRight'&&chapter<46)location.href=prefix+'the-meridian-of-ash-chapter-'+String(chapter+1).padStart(2,'0')+'.html';if(event.key==='ArrowLeft'&&chapter>0)location.href=chapter===1?prefix+'the-meridian-of-ash-prologue.html':prefix+'the-meridian-of-ash-chapter-'+String(chapter-1).padStart(2,'0')+'.html';});
      const progress=nav.querySelector('.mrt-progress');
      const progressLabel=locale==='ru'?'Прокрутка книги: перетащите ползунок для перехода к главе':locale==='de'?'Lesefortschritt: ziehen, um zu einem Kapitel zu springen':locale==='fr'?'Progression du livre : faites glisser pour changer de chapitre':locale==='it'?'Avanzamento del libro: trascina per cambiare capitolo':locale==='ja'?'読書進捗：ドラッグして章へ移動':locale==='zh-CN'?'阅读进度：拖动以跳转章节':locale==='tr'?'Kitap ilerlemesi: bölüme gitmek için sürükleyin':locale==='hi'?'पठन प्रगति: अध्याय पर जाने के लिए खींचें':'Book progress: drag to jump to a chapter';
      progress.setAttribute('aria-label',progressLabel); progress.title=progressLabel;
      const maxScroll=()=>Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
      const currentFraction=()=>Math.min(0.999,Math.max(0,window.scrollY/maxScroll()));
      const bookPosition=()=>Math.min(46.999,Math.max(0,chapter+currentFraction()));
      const paintProgress=()=>{const value=bookPosition();progress.value=String(value);progress.style.setProperty('--mrt-progress',(value/47*100)+'%');};
      let scrollTick=false;
      window.addEventListener('scroll',()=>{if(!scrollTick){scrollTick=true;requestAnimationFrame(()=>{paintProgress();scrollTick=false;});}},{passive:true});
      window.addEventListener('resize',paintProgress,{passive:true});
      progress.addEventListener('input',()=>{const value=Number(progress.value);progress.style.setProperty('--mrt-progress',(value/47*100)+'%');});
      progress.addEventListener('change',()=>{const value=Math.min(46.999,Math.max(0,Number(progress.value)));const targetDoc=Math.floor(value);const targetFraction=value-targetDoc;const target=targetDoc===0?prefix+'the-meridian-of-ash-prologue.html':prefix+'the-meridian-of-ash-chapter-'+String(targetDoc).padStart(2,'0')+'.html';try{sessionStorage.setItem('meridian-reader-target-fraction',String(targetFraction));sessionStorage.setItem('meridian-reader-target-page',target);}catch(_){}if(target===location.pathname){window.scrollTo({top:targetFraction*maxScroll(),behavior:'smooth'});paintProgress();}else{location.href=target;}});
      try{const pendingPage=sessionStorage.getItem('meridian-reader-target-page');const pendingFraction=sessionStorage.getItem('meridian-reader-target-fraction');if(pendingPage===location.pathname&&pendingFraction!==null){sessionStorage.removeItem('meridian-reader-target-page');sessionStorage.removeItem('meridian-reader-target-fraction');const fraction=Math.min(0.999,Math.max(0,Number(pendingFraction)));requestAnimationFrame(()=>requestAnimationFrame(()=>{window.scrollTo(0,fraction*maxScroll());paintProgress();}));}}catch(_){}
      paintProgress();

      const style=document.createElement('style'); style.textContent=`.meridian-reader-toolbar{position:fixed;z-index:10040;left:50%;bottom:max(10px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(760px,calc(100vw - 24px));display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px 13px;border:1px solid #46554e;border-radius:12px;background:rgba(9,14,18,.94);box-shadow:0 8px 30px #0009;backdrop-filter:blur(12px);font:12px/1.3 system-ui,sans-serif;color:#dfe7e3}.meridian-reader-toolbar a{display:inline-flex;align-items:center;gap:5px;padding:7px 9px;border-radius:7px;color:#dbe7df;text-decoration:none;white-space:nowrap}.meridian-reader-toolbar a:hover{background:#26332d;color:#fff}.mrt-progress-label{color:#aab8b0;white-space:nowrap;text-align:center;flex:1}.mrt-language{max-width:118px;border:1px solid #46554e;border-radius:7px;background:#111a16;color:#dbe7df;padding:6px 4px;font:11px system-ui,sans-serif;cursor:pointer}.mrt-jump{max-width:112px;border:1px solid #52645a;border-radius:7px;background:#17221c;color:#e3eee6;padding:6px 5px;font:11px system-ui,sans-serif;cursor:pointer}.mrt-jump:focus-visible,.mrt-language:focus-visible{outline:2px solid #a6bcae;outline-offset:2px}.mrt-hide{border:0;background:transparent;color:#9daaa2;font-size:20px;cursor:pointer;padding:2px 6px}.mrt-progress{position:absolute;bottom:-5px;left:12px;width:calc(100% - 24px);height:14px;margin:0;padding:0;appearance:none;-webkit-appearance:none;background:transparent;cursor:ew-resize;touch-action:pan-y;z-index:2}.mrt-progress::-webkit-slider-runnable-track{height:3px;border-radius:4px;background:linear-gradient(to right,#a6bcae 0%,#a6bcae var(--mrt-progress,0%),#27332e var(--mrt-progress,0%),#27332e 100%)}.mrt-progress::-moz-range-track{height:3px;border-radius:4px;background:#27332e}.mrt-progress::-moz-range-progress{height:3px;border-radius:4px;background:#a6bcae}.mrt-progress::-webkit-slider-thumb{-webkit-appearance:none;width:11px;height:11px;margin-top:-4px;border:2px solid #dce8df;border-radius:50%;background:#829b89;box-shadow:0 0 0 3px #a6bcae33}.mrt-progress::-moz-range-thumb{width:9px;height:9px;border:2px solid #dce8df;border-radius:50%;background:#829b89;box-shadow:0 0 0 3px #a6bcae33}.mrt-hidden{display:none!important}body{padding-bottom:76px}#zombcash-floating-assistant{bottom:84px!important}@media(max-width:540px){#zombcash-floating-assistant{bottom:82px!important}}@media(max-width:540px){.meridian-reader-toolbar{gap:3px;padding:8px 7px 12px;width:calc(100vw - 16px);flex-wrap:wrap;justify-content:center}.meridian-reader-toolbar a{padding:7px 5px;font-size:11px}.mrt-language{max-width:94px;font-size:10px}.mrt-jump{max-width:105px;font-size:10px}.mrt-progress-label{font-size:10px;flex:1 1 100%;order:10}.mrt-hide{font-size:18px}.meridian-reader-toolbar a span{display:inline}}@media(max-width:380px){.meridian-reader-toolbar .mrt-progress-label{display:none}.meridian-reader-toolbar .mrt-language{max-width:82px}.mrt-jump{max-width:94px}.meridian-reader-toolbar a{padding:6px 4px;font-size:10px}}`;
      document.head.appendChild(style); document.body.appendChild(nav);
      nav.querySelector('.mrt-hide').addEventListener('click',()=>{nav.classList.add('mrt-hidden');try{sessionStorage.setItem('meridian-reader-nav-hidden','1')}catch(_){}});
      try{if(sessionStorage.getItem('meridian-reader-nav-hidden')==='1')nav.classList.add('mrt-hidden')}catch(_){}
    }
  } catch (error) { console.warn('[ZombieCash] Meridian reader toolbar skipped:',error); }

  // Load the shared Phantom donation flow on every public page.
  if (!window.__zcWalletScriptRequested) {
    window.__zcWalletScriptRequested = true;
    const walletScript = document.createElement('script');
    walletScript.src = '/site-wallet.js?v=donation-phantom-v6';
    walletScript.defer = true;
    document.head.appendChild(walletScript);
  }


})();

