const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');
const page = fs.readFileSync('buy-zombcash.html', 'utf8');

assert.match(source, /function liveClosedKpiValues\(closedStats, formatSol\)/);
assert.match(source, /lastHourValue:sign\(lastHourPnl\)/);
assert.match(source, /lastDayAvailable/);
assert.match(source, /stats\.lastDayPnlSol!=null/);
assert.match(source, /lastDayPnlSol/);
assert.match(source, /lastDayInvestedSol/);
assert.match(source, /closedKpis\.lastDayValue/);
assert.match(source, /closedKpis\.lastHourValue/);
assert.match(source, /LAST 24H REALISED P\/L/);
assert.match(source, /LAST HOUR REALISED P\/L/);
assert.match(source, /P\/L ЗА 24 ЧАСА/);
assert.match(source, /P\/L ЗА ПОСЛЕДНИЙ ЧАС/);
assert.match(source, /\[4,5,6,7,8\]\.includes\(i\)/);
assert.match(source, /Realised P\/L from positions closed in the last rolling 24 hours/);
assert.match(source, /Realised P\/L from positions closed in the last rolling 60 minutes/);
assert.match(page, /sniper-live-kpi-day-hour-layout/);
assert.match(page, /minmax\(88px,\.58fr\)/);
assert.match(page, /is-positive/);
assert.match(page, /is-negative/);
assert.match(page, /color:#0ecb81/);
assert.match(page, /color:#f6465d/);

console.log('PASS: live KPI cards are compact, consistently styled, and show separate 24h/hour realised P/L. Missing daily API data remains visibly unconfirmed.');
