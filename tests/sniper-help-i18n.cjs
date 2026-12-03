const { chromium } = require('playwright');

const BASE = process.env.SITE_URL || 'http://127.0.0.1:4173/';
const locales = [
  { code: 'en', marker: 'PAPER DEMO AND LIVE ARE SEPARATE SYSTEMS.' },
  { code: 'ru', marker: 'PAPER DEMO И LIVE — ДВЕ ОТДЕЛЬНЫЕ СИСТЕМЫ.' },
  { code: 'de', marker: 'DER PAPER-DEMO-MODUS IST VERFÜGBAR. ECHTER HANDEL IST NOCH NICHT FREIGESCHALTET.' },
  { code: 'fr', marker: 'LE MODE DÉMO EST DISPONIBLE. LE TRADING RÉEL N’EST PAS ENCORE ACTIVÉ.' },
  { code: 'it', marker: 'LA DEMO È DISPONIBILE. IL TRADING REALE NON È ANCORA ATTIVO.' },
  { code: 'ja', marker: '現在利用できるのはデモモードのみです。実取引はまだ有効化されていません。' },
  { code: 'zh-CN', marker: '目前仅开放模拟模式，真实交易尚未启用。' },
  { code: 'tr', marker: 'ŞU ANDA YALNIZCA DEMO MODU AÇIKTIR. GERÇEK İŞLEM HENÜZ ETKİN DEĞİLDİR.' },
  { code: 'hi', marker: 'अभी केवल डेमो मोड उपलब्ध है। वास्तविक ट्रेडिंग अभी सक्षम नहीं है।' },
];
const viewports = [
  { name: 'small-mobile', width: 320, height: 740 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 1000 },
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  const failures = [];
  const passed = [];
  try {
    const page = await browser.newPage();
    page.on('pageerror', error => {
      failures.push({ test: 'pageerror', error: error.message });
      page.evaluate(message => {
        window.__sniperHelpPageErrors = [...(window.__sniperHelpPageErrors || []), message];
      }, error.message).catch(() => {});
    });
    for (const locale of locales) {
      for (const viewport of viewports) {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        const url = new URL((locale.code === 'en' ? '' : locale.code + '/') + 'buy-zombcash.html', BASE);
        const response = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 30000 });
        if (!response || response.status() >= 400) {
          failures.push({ locale: locale.code, viewport: viewport.name, error: 'HTTP ' + (response?.status() ?? 'no response') });
          continue;
        }
        try {
          await page.waitForSelector('#zs-help-panel', { state: 'attached', timeout: 15000 });
          const helpTab = page.locator('.zs-nav button[data-zs-nav="4"]');
          const panel = page.locator('#zs-help-panel');
          const beforeClick = await page.evaluate(() => ({
            root: document.querySelector('.sniper-demo')?.outerHTML.slice(0, 1200) || null,
            navCount: document.querySelectorAll('.zs-nav button[data-zs-nav]').length,
            helpTab: document.querySelector('.zs-nav button[data-zs-nav="4"]')?.outerHTML || null,
            panelClass: document.querySelector('#zs-help-panel')?.className || null,
            scriptLoaded: [...document.scripts].some(s => /sniper-demo\.js/.test(s.src)),
          }));
          // Use the native click event: at the 768px breakpoint Playwright's forced pointer click can be swallowed by the dashboard's overlapping layout layers.
          await helpTab.evaluate(button => button.click());
          const afterClick = await page.evaluate(() => ({
            activeTab: document.querySelector('.sniper-demo')?.dataset.activeTab || null,
            helpTabSelected: document.querySelector('.zs-nav button[data-zs-nav="4"]')?.getAttribute('aria-selected') || null,
            panelClass: document.querySelector('#zs-help-panel')?.className || null,
            pageErrors: window.__sniperHelpPageErrors || [],
          }));
          try {
            await panel.waitFor({ state: 'visible', timeout: 5000 });
          } catch (error) {
            throw new Error('Help tab did not activate. before=' + JSON.stringify(beforeClick) + ' after=' + JSON.stringify(afterClick) + ' cause=' + error.message);
          }
          const text = await panel.innerText();
          if (!text.includes(locale.marker)) throw new Error('Localized demo notice missing: ' + locale.marker);
          if ((await panel.locator('.zs-help-card').count()) !== 5) throw new Error('Expected five Help & Safety sections');
          if (text.includes('No live wallets, private keys or transactions are used.')) throw new Error('Obsolete Help text is still visible');
          const dimensions = await panel.evaluate(el => ({
            panelWidth: el.clientWidth,
            panelScrollWidth: el.scrollWidth,
            documentWidth: document.documentElement.scrollWidth,
            viewportWidth: innerWidth,
          }));
          if (dimensions.panelScrollWidth > dimensions.panelWidth + 1) throw new Error('Help panel has horizontal overflow: ' + JSON.stringify(dimensions));
          if (dimensions.documentWidth > dimensions.viewportWidth + 1) throw new Error('Page has horizontal overflow: ' + JSON.stringify(dimensions));
          await page.locator('[data-zs-nav="0"]').click();
          if (!(await panel.evaluate(el => el.classList.contains('zs-tab-hidden')))) throw new Error('Help remains visible after switching to Sniper tab');
          passed.push(locale.code + '/' + viewport.name);
        } catch (error) {
          failures.push({ locale: locale.code, viewport: viewport.name, error: error.message });
          await page.screenshot({ path: 'sniper-help-' + locale.code + '-' + viewport.name + '.png', fullPage: true }).catch(() => {});
        }
      }
    }

    // Confirm the language dropdown can switch a live Sniper page to another localized route.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(new URL('buy-zombcash.html', BASE).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('header.zombcash-shared-header .language-trigger', { timeout: 15000 });
    await page.locator('header.zombcash-shared-header .language-trigger').click();
    await page.locator('.language-option[data-lang="ru"]').click();
    await page.waitForURL(url => url.pathname === '/ru/buy-zombcash.html', { timeout: 15000 });
    await page.waitForSelector('#zs-help-panel', { state: 'attached', timeout: 15000 });
    await page.locator('.zs-nav button[data-zs-nav="4"]').click();
    await page.waitForFunction(marker => {
      const panel = document.querySelector('#zs-help-panel');
      return panel && !panel.classList.contains('zs-tab-hidden') && panel.innerText.includes(marker);
    }, 'PAPER DEMO И LIVE — ДВЕ ОТДЕЛЬНЫЕ СИСТЕМЫ.', { timeout: 5000 });
    passed.push('live-language-switch en->ru');

    console.log(JSON.stringify({ passed: passed.length, failures, passedCases: passed }, null, 2));
    if (failures.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
