const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');

assert.match(source, /lastHourPnl=Number\(closedStats\.lastHourPnlSol\)\|\|0/);
assert.match(source, /lastHourInvested=Number\(closedStats\.lastHourInvestedSol\)\|\|0/);
assert.match(source, /LAST HOUR REALISED P\/L/);
assert.match(source, /P\/L ЗА ПОСЛЕДНИЙ ЧАС/);
assert.match(source, /dashNode\('div','zs-kpi zs-kpi-'\+i\)/);
assert.match(source, /\[4,5,6,7\]\.includes\(i\)/);
assert.match(source, /Realised P\/L from positions closed in the last rolling 60 minutes/);
assert.doesNotMatch(source, /Date\.parse\(p\.closedAt\|\|''\)/);

console.log('PASS: rolling 60-minute realised P/L is consumed from compact server aggregates, not closed position records.');
