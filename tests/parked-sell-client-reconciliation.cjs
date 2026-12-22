const fs=require('node:fs');
const assert=require('node:assert/strict');
const source=fs.readFileSync('sniper-demo.js','utf8');
const section=source.slice(source.indexOf("const tokenSection=dashNode('section','zs-wallet-token-section')"),source.indexOf("const depositNote=dashNode"));
const render=section.slice(section.indexOf('const renderTokenBalances='));
const run=section.slice(section.indexOf('const runParkedAction='),section.indexOf("refreshParked.addEventListener"));
assert.ok(section.includes("'PARKED POSITIONS'"));
assert.ok(render.includes("p.position_status==='parked'"));
assert.ok(render.includes('BigInt(String(t.rawAmount))>0n'));
assert.ok(render.includes('!item||!!lock'));
assert.ok(render.includes("action==='burn'&&!burnAvailable"));
assert.ok(render.includes("action==='transfer'&&(!withdrawalEnabled||transferPaused||walletBurnPending)"));
assert.ok(run.includes("pendingFor(p)||!p.confirmedTokenBalance"));
assert.ok(run.indexOf("apiAction('parked-action-preview'")<run.indexOf('reviewAction('));
assert.ok(run.indexOf('if(!ok)')<run.indexOf('const result=await apiAction(path,body'));
assert.ok(run.includes("preview.simulated!==true||preview.broadcasted!==false"));
assert.ok(run.includes("'SELL PARKED TOKEN'")&&run.includes("'BURN PARKED TOKEN'")&&run.includes("'WITHDRAW ASSET'"));
assert.ok(run.includes('expectedAmountRaw=preview.amountRaw')&&run.includes('expectedDestination=preview.destination'));
assert.ok(run.includes('expectedQuantity:preview.trackedAmount'));
assert.ok(run.includes('expectedFeeLamports=preview.feeLamports'));
assert.ok(run.includes('requestId:makeWithdrawalRequestId()'));
assert.ok(run.includes("executing?'pending':'blocked'"));
assert.ok(run.includes("status==='confirmed'&&result.ok===true"));
assert.ok(run.includes("await loadBalance();void loadActivity()"));
assert.ok(run.indexOf('await loadBalance()')<run.lastIndexOf('parkedBusy=false'));
assert.ok(render.includes("local?.status==='pending'"));
assert.ok(section.includes("link.href='https://solscan.io/tx/'+sig"));
assert.ok(source.includes('balanceData.parkedActionsPreview===true'));
console.log('Parked-position preview, explicit confirmation, receipt and action safeguards: PASS');
assert.ok(run.includes("status==='blocked'||status==='failed'||(result.signed===false&&result.broadcast===false)"));
assert.ok(run.includes("BURN PARKED TOKEN - VALUE MAY REMAIN"));
assert.ok(section.includes("acknowledge.type='checkbox'"));
assert.ok(section.includes("accept.disabled=!acknowledge.checked"));
assert.ok(section.includes("destructive&&(!acknowledge||!acknowledge.checked)"));
assert.ok(render.includes("!activeSellRequests.includes(local.requestId)"));
assert.ok(render.includes("String(p.confirmedTokenBalance.amount)===local.baselineChain"));
assert.ok(section.includes("tokenSection.append(tokenHeading,summary,toolbar,quoteSection,lastOperation,tokenList,operationsFold)"));
assert.ok(!section.includes("zs-wallet-usdc-section"));
assert.ok(!source.includes("balanceData.usdcBalance||null"));
assert.ok(section.includes("PARKED NON-SOL ASSETS"));
const quoteRender=section.slice(section.indexOf('function renderQuoteAssets('),section.indexOf('const renderTokenBalances='));
assert.ok(quoteRender.includes('Total received from sales'));
assert.ok(quoteRender.includes('Current balance'));
assert.ok(!quoteRender.includes('runParkedAction('));
assert.ok(!quoteRender.includes('apiAction('));
assert.ok(source.includes("USDC_MINT"));
assert.ok(source.includes("balanceData.activeParkedSellRequests"));
console.log('Parked receipt recovery and explicit uncertain-burn acknowledgement: PASS');

assert.ok(run.includes("allowUnverifiedRoute:action==='burn'"),'Burn inspection is direct, without a preliminary blocked action');
assert.ok(run.includes("allowUnverifiedRoute:routeUnverified"),'Only the acknowledged uncertainty is propagated to execution');
assert.ok(!run.includes("allowUnknown"),'No hidden second-stage button');
assert.ok(render.includes("Burn · review"));
const vm=require('node:vm');
async function exerciseBurn(preview,approve){
  const calls=[],reviews=[],records=[];
  const ctx={parkedBusy:false,parkedPreviewReady:true,pendingFor:()=>null,
    refreshRows(){},record(...args){records.push(args)},tr:(_r,e)=>e,
    readableError:x=>x,actionNames:{burn:'Burn'},
    apiAction:async(path,body)=>{calls.push({path,body});return path==='parked-action-preview'?preview:{ok:true,status:'confirmed',burnedAmount:'69.006581'}},
    reviewAction:async(...args)=>{reviews.push(args);return approve},
    makeWithdrawalRequestId:()=> 'test-request-id',loadBalance:async()=>{},loadActivity:async()=>{},
    sigs:()=>[],pendingStatuses:new Set()};
  const fn=vm.runInNewContext(run.slice(0,run.lastIndexOf(';')+1)+'\nrunParkedAction',ctx);
  const result=await fn({position_id:'test',mint:'mint',quantity:'69.006581',confirmedTokenBalance:{amount:'69.006581'}},'burn');
  return {calls,reviews,records,result};
}
(async()=>{
 const uncertain={ok:true,status:'burn_ready',simulated:true,broadcasted:false,routeUnverified:true,routeWarning:'sell_route_check_inconclusive',trackedAmount:'69.006581',onChainAmount:'69.006581',feeLamports:5000,rentReclaimSupported:true,rentQuoteId:'a'.repeat(64),rentLamports:2039280,closeAccounts:1,netRentLamports:2034280};
 let x=await exerciseBurn(uncertain,false);
 assert.equal(x.calls.length,1);assert.equal(x.calls[0].body.allowUnverifiedRoute,true);assert.equal(x.reviews[0][4],true);assert.equal(x.reviews[0][5].amount,'69.006581');assert.equal(x.reviews[0][5].fee,'0.000005000');assert.equal(x.reviews[0][5].net,'0.002034280');assert.equal(x.reviews[0][5].rent,'0.002039280');assert.equal(x.reviews[0][5].closeAccounts,1);assert.equal(x.result,'cancelled');
 x=await exerciseBurn(uncertain,true);
 assert.equal(x.calls.length,2);assert.equal(x.calls[1].body.confirmation,'BURN PARKED TOKEN - VALUE MAY REMAIN');assert.equal(x.calls[1].body.allowUnverifiedRoute,true);assert.equal(x.calls[1].body.expectedFeeLamports,5000);assert.equal(x.calls[1].body.expectedQuantity,'69.006581');assert.equal(x.calls[1].body.reclaimRent,true);assert.equal(x.calls[1].body.confirmRentReclaim,true);assert.equal(x.calls[1].body.expectedRentQuote,'a'.repeat(64));
 x=await exerciseBurn({...uncertain,routeUnverified:false},true);
 assert.equal(x.calls[1].body.allowUnverifiedRoute,false);assert.equal(x.calls[1].body.confirmation,'BURN PARKED TOKEN');
 x=await exerciseBurn({...uncertain,rentReclaimSupported:false},true);
 assert.equal(x.calls.length,1);assert.equal(x.reviews.length,0);assert.equal(x.result,'blocked');
 x=await exerciseBurn({ok:false,status:'sell_available',simulated:false,broadcasted:false},true);
 assert.equal(x.calls.length,1);assert.equal(x.reviews.length,0);assert.equal(x.result,'blocked');
 x=await exerciseBurn({ok:false,status:'blocked',error:'burn_simulation_failed',broadcasted:false},true);
 assert.equal(x.calls.length,1);assert.equal(x.reviews.length,0);
 console.log('Direct burn review, cancellation, explicit risk, and failed simulation: PASS');
})().catch(err=>{console.error(err);process.exitCode=1});

assert.ok(source.includes('const sourceAttribution=item=>'));
assert.ok(source.includes("route==='jupiter'||route==='dex'"));
assert.ok(source.includes("route==='pump'"));
assert.ok(source.includes("route==='boost_listing'"));
assert.ok(source.includes("'TELEGRAM · GMGN'"));
assert.ok(source.includes("'GECKOTERMINAL'"));
assert.ok(source.includes("'DEXSCREENER'"));
assert.ok(source.includes('markSourceAttribution(identity,p);'));
assert.ok(source.includes('markSourceAttribution(identity,o);'));
assert.ok(!source.includes('markDexEntry('));
console.log('Live position strategy and discovery-source labels: PASS');
