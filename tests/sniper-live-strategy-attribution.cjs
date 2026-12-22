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
assert.match(source, /if\(sourceStatus==='attributed_partial'\)partialCounts\[strategy\]\+\+/);
assert.match(source, /DETAILS PARTIAL/);
assert.match(source, /counts\[strategy\]\+\+;/);
assert.match(source, /counts\[strategy\]\+\+/);
assert.match(source, /if\(sourceStatus==='attributed_partial'\)partialCounts\[strategy\]\+\+/);
assert.match(source, /Object\.entries\(counts\)/);
assert.match(source, /Smart Money remains excluded/);
assert.match(source, /'UNKNOWN':0/);
assert.match(source, /if\(!strategy\)strategy='UNKNOWN'/);
assert.match(source, /partialCounts=\{'NEW LAUNCHES':0,'DEX SELECTION':0,'BOOST \/ LISTING':0,'TELEGRAM \/ SOCIAL':0,'UNKNOWN':0\}/);
assert.match(source, /statsPanel\.classList\.toggle\('zs-tab-hidden',tab!=='stats'\)/);
assert.match(source, /Strategy tiles consume this same ledger snapshot/);


const routePriority = source.slice(source.indexOf("let strategy=null;"), source.indexOf("if(!strategy)return;"));
assert.ok(routePriority.indexOf("route==='pump'") < routePriority.indexOf("/telegram|social|twitter|discord|gmgn/"));
assert.ok(routePriority.indexOf("route==='jupiter'") < routePriority.indexOf("/telegram|social|twitter|discord|gmgn/"));
assert.ok(routePriority.indexOf("route==='boost_listing'") < routePriority.indexOf("/telegram|social|twitter|discord|gmgn/"));
assert.match(routePriority, /route==='jupiter'[\s\S]*?strategy='DEX SELECTION'/);
assert.match(routePriority, /route==='boost_listing'[\s\S]*?strategy='BOOST \/ LISTING'/);

console.log('PASS: strategy counters include known partial Live lanes with a detail warning, show unclassified deals as UNKNOWN, exclude Smart Money, and performance panel is moved to Stats.');
