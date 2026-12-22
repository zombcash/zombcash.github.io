const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');

assert.match(source, /authoritative dashboard snapshot/);
assert.match(source, /state\.liveDashboard\?\.positions/);
assert.match(source, /sourceStatus!=='attributed'&&sourceStatus!=='attributed_partial'/);
assert.match(source, /let unattributedPositions=0/);
assert.match(source, /unattributedPositions\+\+/);
assert.match(source, /SOURCE ATTRIBUTION NOT AVAILABLE/);
assert.match(source, /These legacy positions do not contain persisted source attribution/);
assert.ok(source.includes('#zombie-sniper-demo.zs-mode-live[data-active-tab="stats"] .zs-stats-extra{display:block!important}'));
assert.match(source, /attribution\.execution_route/);
assert.match(source, /counts\[strategy\]\+\+;/);
assert.match(source, /counts\[strategy\]\+\+/);
assert.match(source, /Object\.entries\(counts\)/);
assert.match(source, /Smart Money remains excluded/);
assert.match(source, /'UNKNOWN':0/);
assert.match(source, /if\(!strategy\)strategy='UNKNOWN'/);
assert.match(source, /statsPanel\.classList\.toggle\('zs-tab-hidden',tab!=='stats'\)/);
assert.match(source, /Strategy tiles consume this same ledger snapshot/);
const refreshBlock=source.slice(source.indexOf("async function refreshResultsNow"),source.indexOf("function init(){",source.indexOf("async function refreshResultsNow")));
assert.match(refreshBlock, /if\(state\.resultsRefreshing\)return/);
assert.match(refreshBlock, /button\.disabled=true/);
assert.match(refreshBlock, /setAttribute\('aria-busy','true'\)/);
assert.match(refreshBlock, /waitForIdle/);
assert.match(refreshBlock, /loadLiveDashboard\(true\)/);
assert.match(refreshBlock, /refreshLiveWalletBalance\(true\)/);
assert.match(refreshBlock, /renderLiveDashboardViews\(\)/);
assert.match(refreshBlock, /without reloading the page/);
assert.doesNotMatch(refreshBlock, /window\.location\.reload/);
assert.match(source, /data-active-tab="sniper"[^}]*grid-template-columns:minmax\(0,1\.05fr\) minmax\(0,\.62fr\) minmax\(0,1\.5fr\) minmax\(0,1\.25fr\) minmax\(0,1\.2fr\)/);

assert.match(source, /card\.append\(dashNode\('small','',vals\[1\]\[0\]\),dashNode\('strong','zs-counter',vals\[1\]\[1\]\)\)/);
assert.match(source, /zs-live-exposure-summary '\+\(unrealized>=0\?'is-positive':'is-negative'\)/);
assert.match(source, /\[\[vals\[2\]\[0\],vals\[2\]\[1\]\],\[vals\[3\]\[0\],vals\[3\]\[1\]\]\]/);
assert.match(source, /zs-live-exposure-metric/);
assert.match(source, /#zs-kpis \.zs-live-exposure-summary\{display:grid!important;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important;grid-auto-flow:column!important/);
assert.doesNotMatch(source, /zs-live-open-summary|zs-live-open-metric/);


const routePriority = source.slice(source.indexOf("let strategy=null;"), source.indexOf("if(!strategy)return;"));
assert.ok(routePriority.indexOf("route==='pump'") < routePriority.indexOf("/telegram|social|twitter|discord|gmgn/"));
assert.ok(routePriority.indexOf("route==='jupiter'") < routePriority.indexOf("/telegram|social|twitter|discord|gmgn/"));
assert.ok(routePriority.indexOf("route==='boost_listing'") < routePriority.indexOf("/telegram|social|twitter|discord|gmgn/"));
assert.match(routePriority, /route==='jupiter'[\s\S]*?strategy='DEX SELECTION'/);
assert.match(routePriority, /route==='boost_listing'[\s\S]*?strategy='BOOST \/ LISTING'/);

assert.doesNotMatch(source, /DETAILS PARTIAL|partialCounts/);
assert.doesNotMatch(source, /zs-wallet-usdc-section|usdcSection|usdcValue|usdcNote/);
assert.match(source, /PARKED NON-SOL ASSETS/);
console.log('PASS: Live strategy counters are single totals without duplicate partial labels; USDC is shown only in the parked non-SOL asset list; Smart Money remains excluded.');
