const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=fs.readFileSync('sniper-demo.js','utf8');
const start=src.indexOf('      const rentRunBulk=async (preview,startIndex=0)=>');
const end=src.indexOf('      const rentScheduleStatus=',start);
assert.ok(start>=0&&end>start);
const snippet=src.slice(start,end);
const preview={bulkPlanId:'mock',bulkAccounts:712,bulkBatches:45,bulkExpiresAt:Date.now()+45*60000};
async function exercise(mode,startIndex=0){
  const calls=[],renders=[],saved=[];
  const ctx={rentStopRequested:false,rentAutoPending:false,rentPanel:{isConnected:true},authToken:()=> 'mock-token',token:'mock-token',rentStop:{},rentProgress:{},rentResult:{textContent:''},rentRu:false,
    rentRemember(p,i){saved.push(i);},rentForget(){saved.push('clear');},rentSetScanLabel(v){ctx.scanRecalc=!!v;},rentSaveSummary(v){ctx.summary=v;},rentSol(v){return String(v);},
    rentRenderBulk(data){renders.push(data);ctx.rentResult.textContent=data.status;},
    rentRequest:async(path,body)=>{
      assert.equal(path,'rent-execute');assert.equal(body.confirmation,'RECLAIM ALL EMPTY ACCOUNTS');assert.equal(body.bulkPlanId,'mock');
      calls.push(body.batchIndex);
      if(mode==='network'&&calls.length===2)throw Error('offline');
      if(mode==='expired'&&calls.length===2){let e=Error('expired');e.httpStatus=409;throw e;}
      if(mode==='stop'&&calls.length===1)ctx.rentStopRequested=true;
      if(mode==='detach'&&calls.length===1)ctx.rentPanel.isConnected=false;
      let next=body.batchIndex+1;
      if(mode==='pending'&&calls.length<=12)return {bulk:{status:'pending',nextBatch:0,totalAccounts:712,totalBatches:45,confirmedAccounts:0}};
      if(mode==='retry'&&calls.length===1)return {bulk:{status:'retry',nextBatch:0,totalAccounts:712,totalBatches:45,confirmedAccounts:0}};
      if(mode==='cursor'&&calls.length===1)next=3;
      return {bulk:{status:next===45?'complete':'running',nextBatch:next,totalAccounts:712,totalBatches:45,confirmedAccounts:Math.min(712,next*16)}};
    },
    setTimeout:cb=>cb(),Promise,Math,Date,Number};
  const fn=vm.runInNewContext(snippet+'\nrentRunBulk',ctx);
  await fn(preview,startIndex);
  return {calls,renders,saved,ctx};
}
(async()=>{
  let a=await exercise('all');assert.deepEqual(a.calls,Array.from({length:45},(_,i)=>i));assert.equal(a.renders.at(-1).confirmedAccounts,712);
  assert.equal(a.ctx.scanRecalc,true);
  const summaryStart=src.indexOf('const rentRenderBulk=(bulk,request)=>');
  const summaryEnd=src.indexOf('const rentRunBulk=async',summaryStart);
  assert.ok(summaryStart>=0&&summaryEnd>summaryStart,'rent cycle summary renderer must exist');
  const summaryBlock=src.slice(summaryStart,summaryEnd);
  assert.ok(summaryBlock.includes('bulk.successfulBatches'));
  assert.ok(summaryBlock.includes('bulk.waitingBatches'));
  assert.ok(summaryBlock.includes('bulk.failedBatches'));
  assert.ok(summaryBlock.includes('bulk.deferredAccounts'));
  assert.ok(src.includes('RECALCULATE AGAIN'));
  assert.ok(src.includes('ПЕРЕСЧИТАТЬ ЗАНОВО'));
  assert.ok(src.includes('localStorage.setItem(rentResumeKey'),'approved plan cursor must survive browser restarts');
  assert.ok(src.includes('localStorage.getItem(rentResumeKey'),'resume must restore the durable plan cursor');
  assert.ok(src.includes('localStorage.setItem(rentSummaryKey'),'cycle summary must survive browser restarts');
  assert.ok(src.includes('rentRemember(saved,saved.index)'),'transient server disconnect must preserve the cursor');
  assert.ok(src.includes('Connection interrupted. Queue saved'),'user must be told the queue is resumable after a disconnect');
  assert.ok(src.includes('processedAccounts!==preview.bulkAccounts'),'completion must account for both confirmed and deferred accounts');
  a=await exercise('pending');assert.deepEqual(a.calls.slice(0,13),Array(13).fill(0));assert.equal(a.calls.length,57);
  a=await exercise('retry');assert.deepEqual(a.calls.slice(0,3),[0,0,1]);assert.equal(a.calls.length,46);
  a=await exercise('stop');assert.deepEqual(a.calls,[0]);assert.equal(a.ctx.rentStop.hidden,true);assert.notEqual(a.saved.at(-1),'clear');
  a=await exercise('detach');assert.deepEqual(a.calls,[0]);assert.notEqual(a.saved.at(-1),'clear');
  a=await exercise('network');assert.deepEqual(a.calls.slice(0,4),[0,1,1,2]);assert.equal(a.calls.length,46);
  a=await exercise('expired');assert.deepEqual(a.calls,[0,1]);assert.equal(a.saved.at(-1),'clear');
  a=await exercise('cursor');assert.deepEqual(a.calls.slice(0,3),[0,3,4]);
  a=await exercise('resume',10);assert.equal(a.calls[0],10);assert.equal(a.calls.length,35);

  const inventoryStart=src.indexOf('          if(data.inventory?.counts){');
  const inventoryEnd=src.indexOf("          if(data.reason==='existing_request_or_withdrawal')",inventoryStart);
  assert.ok(inventoryStart>=0&&inventoryEnd>inventoryStart,'rent inventory renderer must exist');
  const inventoryBlock=src.slice(inventoryStart,inventoryEnd);
  assert.ok(inventoryBlock.includes('n.eligibleEmpty'));
  assert.ok(inventoryBlock.includes('n.trackedNonempty'));
  assert.ok(inventoryBlock.includes('n.untracked'));
  assert.ok(inventoryBlock.includes('n.protectionReasons'),'wallet UI must render aggregate protection reasons');
  assert.ok(inventoryBlock.includes('n.protectionPositionStatuses'),'wallet UI must render position status counts');
  assert.ok(inventoryBlock.includes('counts may overlap'),'wallet UI must explain overlapping blocker counts');
  assert.ok(inventoryBlock.includes('mint_not_reclaim_eligible'),'wallet UI must provide a readable allowlist blocker label');
  assert.ok(!inventoryBlock.includes('x.address'),'wallet UI must not render token-account addresses');
  assert.ok(!inventoryBlock.includes('x.mint'),'wallet UI must not render mint identifiers');
  assert.ok(!inventoryBlock.includes('untracked.slice')&&!inventoryBlock.includes('unknown.slice'),'wallet UI must not render per-account inventory lists');
  assert.ok(src.includes('if(!window.confirm(confirmText))return;'));
  assert.ok(src.includes("rentScheduleStatus(20000)"));
  console.log('Bulk rent: 45 batches, long pending, safe retry, reconnect, reload, stale cursor, stop and expiry PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
