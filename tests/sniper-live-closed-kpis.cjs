const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');
const match = source.match(/function liveClosedKpiValues\\(closedStats, formatSol\\)\\s*\\{([\\s\\S]*?)\\n  \\}/);
assert.ok(match, 'Live closed KPI calculation helper must exist');

const calculate = new Function('closedStats', 'formatSol', match[1]);
const format = (value, digits) => Number(value).toFixed(digits);
const productionShapeFixture = {
  closedCount: 3884,
  cashReconciledCount: 3722,
  cashPnlSol: -3.180997539,
  cashBuyDebitSol: 13.849625115,
  lastHourPnlSol: -0.014906478,
  lastHourInvestedSol: 0.143399145
};
const values = calculate(productionShapeFixture, format);
assert.equal(values.walletLabelCount, '3722/3884');
assert.equal(values.walletValue, '-3.180998 SOL · -22.97%');
assert.equal(values.lastHourValue, '-0.014906 SOL · -10.40%');

const zero = calculate({}, format);
assert.equal(zero.walletLabelCount, '0/0');
assert.equal(zero.walletValue, '—');
assert.equal(zero.lastHourValue, '+0.000000 SOL · +0.00%');

assert.match(source, /closedKpis\\.walletValue/);
assert.match(source, /closedKpis\\.lastHourValue/);
console.log('PASS: WALLET SOL and LAST HOUR KPI values render correctly from populated and empty closedStats fixtures.');
