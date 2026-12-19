const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');

assert.match(source, /const hourStart=hourEnd-60\*60\*1000/);
assert.match(source, /Date\.parse\(p\.closedAt\|\|''\)/);
assert.match(source, /lastHourPnl=lastHourClosed\.reduce\(\(sum,p\)=>sum\+\(Number\(p\.netPnlSol\)\|\|0\),0\)/);
assert.match(source, /LAST HOUR REALISED P\/L/);
assert.match(source, /P\/L ЗА ПОСЛЕДНИЙ ЧАС/);
assert.match(source, /dashNode\('div','zs-kpi zs-kpi-'\+i\)/);
assert.match(source, /\[4,5,6,7\]\.includes\(i\)/);
assert.match(source, /Realised P\/L from positions closed in the last rolling 60 minutes/);

console.log('PASS: rolling 60-minute realised P/L KPI is present, timestamp-bounded, localised and tone-coded.');
