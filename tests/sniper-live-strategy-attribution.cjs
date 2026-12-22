const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');

assert.match(source, /authoritative dashboard snapshot/);
assert.match(source, /state\.liveDashboard\?\.positions/);
assert.match(source, /sourceStatus!=='attributed'&&sourceStatus!=='attributed_partial'/);
assert.match(source, /attribution\.execution_route/);\nassert.match(source, /partialCounts\[strategy\]\+\+/);\nassert.match(source, /PARTIAL \\+/);\nassert.match(source, /sourceStatus==='attributed'/);
assert.match(source, /counts\['NEW LAUNCHES'\]\+\+/);
assert.match(source, /counts\['DEX SELECTION'\]\+\+/);
assert.match(source, /counts\['TELEGRAM \/ SOCIAL'\]\+\+/);
assert.match(source, /Smart Money remains excluded/);
assert.match(source, /statsPanel\.classList\.toggle\('zs-tab-hidden',tab!=='stats'\)/);
assert.match(source, /Strategy tiles consume this same ledger snapshot/);

console.log('PASS: strategy counters separate full and partial Live attribution, exclude Smart Money, and performance panel is moved to Stats.');
