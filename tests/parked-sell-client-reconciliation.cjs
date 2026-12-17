const fs = require('node:fs');
const source = fs.readFileSync('sniper-demo.js', 'utf8');
const start = source.indexOf("sellParked.addEventListener('click',async()=>{");
const end = source.indexOf("\n            });\n            row.append(sellParked);", start);
if (start < 0 || end < 0) throw new Error('Parked SELL handler was not found');
const handler = source.slice(start, end);
const catchStart = handler.lastIndexOf('}catch(error){');
if (catchStart < 0) throw new Error('Parked SELL error handler was not found');
const catchBlock = handler.slice(catchStart);
const checks = [
  [catchBlock.includes('await loadBalance();'), 'error handler must refresh authoritative wallet/parked state'],
  [catchBlock.includes("sellParked.disabled=true;"), 'error handler must keep the old SELL control locked'],
  [catchBlock.includes('CHECKING SELL STATUS'), 'error handler must display a reconciliation state'],
  [!catchBlock.includes('sellParked.disabled=false;'), 'error handler must not unlock SELL based only on a client exception'],
];
const failures = checks.filter(([ok]) => !ok).map(([, message]) => message);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Parked SELL client reconciliation safeguards: PASS');
}
