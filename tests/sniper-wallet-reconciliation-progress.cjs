const fs = require('node:fs');
const source = fs.readFileSync('sniper-demo.js', 'utf8');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(source.includes("baseline.scannedTransactionCount"), 'wallet UI must display persisted scanned transaction count');
assert(source.includes("baseline.historyBoundaryReached===true"), 'wallet UI must display persisted history-boundary state');
assert(source.includes("CONTINUE HISTORY SCAN"), 'wallet UI must label an in-progress scan as resumable');
assert(source.includes("СНАЧАЛА СОЗДАЙТЕ БАЗУ"), 'wallet UI must prevent scanning before a baseline exists');
assert(source.includes('while(pages<4&&!complete)'), 'wallet UI scan must remain capped at four pages per click');
assert(source.includes("'/api/sniper/wallet/reconciliation/scan'"), 'wallet UI must use the authenticated reconciliation endpoint');
console.log('Sniper wallet reconciliation progress checks passed.');
