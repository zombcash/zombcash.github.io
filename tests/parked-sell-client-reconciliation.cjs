const fs = require('node:fs');
const source = fs.readFileSync('sniper-demo.js', 'utf8');

const renderStart = source.indexOf('const renderTokenBalances=');
const renderEnd = source.indexOf("\n      if(!document.getElementById('zs-wallet-token-styles'))", renderStart);
if (renderStart < 0 || renderEnd < 0) throw new Error('Parked position renderer was not found');
const renderer = source.slice(renderStart, renderEnd);

const sellStart = renderer.indexOf("sellParked.addEventListener('click',async()=>{");
const sellEnd = renderer.indexOf("\n          });\n          actions.append(sellParked);", sellStart);
if (sellStart < 0 || sellEnd < 0) throw new Error('Parked SELL handler was not found');
const sellHandler = renderer.slice(sellStart, sellEnd);

const checks = [
  [source.includes("'PARKED POSITIONS'"), 'panel heading must identify parked positions, not all wallet tokens'],
  [renderer.includes("p.position_status==='parked'"), 'only parked positions may be rendered'],
  [renderer.includes('tokenByMint.has(String(p.mint))'), 'a parked position must match a confirmed wallet token balance'],
  [renderer.includes('BigInt(String(item.rawAmount))>0n'), 'zero raw on-chain balances must not be rendered'],
  [renderer.includes('currentParked.forEach(parkedPosition=>'), 'rows must be built from parked positions, not the general token list'],
  [renderer.includes("const burn=dashNode('button','zs-wallet-token-burn','BURN')"), 'the BURN action must be visible'],
  [renderer.includes('burn.disabled=!burnAvailable||unresolvedSell||unresolvedBurn;'), 'BURN must require server capability and no unresolved SELL/BURN'],
  [renderer.includes("'/api/sniper/wallet/parked-burn'"), 'BURN must call the guarded parked-burn endpoint'],
  [renderer.includes("confirmation:'BURN PARKED TOKEN'"), 'BURN must send the explicit confirmation phrase'],
  [renderer.includes('window.crypto.randomUUID()'), 'BURN must use a unique secure request ID'],
  [renderer.includes('burnAvailable===true'), 'BURN capability must come from the server balance response'],
  [renderer.includes('const withdrawToken=dashNode'), 'WITHDRAW must be visible for every parked position'],
  [renderer.includes('withdrawToken.disabled=!withdrawalEnabled;'), 'WITHDRAW must be disabled until a destination is configured'],
  [renderer.includes('unresolvedBurn'), 'pending BURN reconciliation must lock conflicting SELL/BURN actions'],
  [sellHandler.includes('sellParked.disabled=true;'), 'SELL must lock before the request is sent'],
  [sellHandler.includes("'/api/sniper/wallet/parked-sell'"), 'SELL must continue to use the existing parked-sell endpoint'],
  [sellHandler.includes('await loadBalance();'), 'SELL result must refresh the authoritative wallet snapshot'],
  [!sellHandler.includes('sellParked.disabled=false;'), 'a client-side SELL error must never unlock the action'],
  [renderer.includes('if(!burnAvailable||unresolvedSell||unresolvedBurn)return;'), 'BURN handler must fail closed if server capability or reconciliation is unavailable'],
  [renderer.includes('DO NOT RETRY')||renderer.includes('НЕ ПОВТОРЯЙ'), 'uncertain BURN results must warn against retries'],
];

const failures = checks.filter(([ok]) => !ok).map(([, message]) => message);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Parked-position panel and action safeguards: PASS');
}
