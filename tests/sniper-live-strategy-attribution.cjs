const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');

assert.match(source, /authoritative dashboard snapshot/);
assert.match(source, /state\.liveDashboard\?\.closedStats/);
assert.match(source, /const sourceCounts=closedStats\.strategyCounts\|\|\{\}/);
assert.match(source, /Number\(closedStats\.unattributedCount\)\|\|0/);
assert.match(source, /'NEW LAUNCHES':Number\(sourceCounts\['NEW LAUNCHES'\]\)\|\|0/);
assert.match(source, /'DEX SELECTION':Number\(sourceCounts\['DEX SELECTION'\]\)\|\|0/);
assert.match(source, /'BOOST \/ LISTING':Number\(sourceCounts\['BOOST \/ LISTING'\]\)\|\|0/);
assert.match(source, /'TELEGRAM \/ SOCIAL':Number\(sourceCounts\['TELEGRAM \/ SOCIAL'\]\)\|\|0/);
assert.match(source, /SOURCE ATTRIBUTION NOT AVAILABLE/);
assert.match(source, /These legacy positions do not contain persisted source attribution/);
assert.ok(source.includes('#zombie-sniper-demo.zs-mode-live[data-active-tab="stats"] .zs-stats-extra{display:block!important}'));
assert.match(source, /Object\.entries\(counts\)/);
assert.match(source, /Strategy tiles consume this same ledger snapshot/);
assert.match(source, /statsPanel\.classList\.toggle\('zs-tab-hidden',tab!=='stats'\)/);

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
assert.match(source, /#zombie-sniper-demo\.zs-mode-live #zs-kpis\{grid-template-columns:repeat\(5,minmax\(0,1fr\)\)!important/);

assert.match(source, /card\.append\(dashNode\('small','',vals\[1\]\[0\]\),dashNode\('strong','zs-counter',vals\[1\]\[1\]\)\)/);
assert.match(source, /zs-live-exposure-summary '\+\(unrealized>=0\?'is-positive':'is-negative'\)/);
assert.match(source, /\[\[vals\[2\]\[0\],vals\[2\]\[1\]\],\[vals\[3\]\[0\],vals\[3\]\[1\]\]\]/);
assert.match(source, /zs-live-exposure-metric/);
assert.match(source, /#zs-kpis \.zs-live-exposure-summary\{display:grid!important;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important;grid-auto-flow:column!important/);
assert.doesNotMatch(source, /zs-live-open-summary|zs-live-open-metric/);
assert.doesNotMatch(source, /state\.liveDashboard\?\.positions/);
assert.match(source, /ASSETS · CONVERT TO SOL/);
assert.match(source, /RESIDUALS · CLEANUP/);
assert.match(source, /cleanupOrigin\(entry\)\?cleanupOtherList:quoteList/);
assert.match(source, /burnReady\(p.position_id,tokenRaw\(item\)\)/);
assert.match(source, /preview\.routeUnverified!==false/);
assert.match(source, /CONVERT WALLET ASSET TO SOL/);
assert.match(source, /Minimum after costs/);
console.log('PASS: Live strategy totals use compact attributed aggregates; closed positions are no longer read from the recurring snapshot.');
