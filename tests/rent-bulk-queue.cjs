const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=fs.readFileSync('sniper-demo.js','utf8');
const start=src.indexOf('      const rentRunBulk=async preview=>');
const end=src.indexOf("      rentScan.addEventListener",start);
assert.ok(start>=0&&end>start);
const snippet=src.slice(start,end);
const preview={bulkPlanId:'mock',bulkAccounts:712,bulkBatches:45};
async function exercise(mode){
  const calls=[],renders=[];
  const ctx={rentStopRequested:false,rentPanel:{isConnected:true},authToken:()=> 'mock-token',token:'mock-token',rentStop:{},rentProgress:{},rentResult:{textContent:''},rentRu:false,
    rentRenderBulk(data){renders.push(data);ctx.rentResult.textContent=data.status;},
    rentRequest:async(path,body)=>{
      assert.equal(path,'rent-execute');assert.equal(body.confirmation,'RECLAIM ALL EMPTY ACCOUNTS');assert.equal(body.bulkPlanId,'mock');
      calls.push(body.batchIndex);
      if(mode==='error'&&calls.length===2)throw Error('offline');
      if(mode==='stop'&&calls.length===1)ctx.rentStopRequested=true;
      if(mode==='detach'&&calls.length===1)ctx.rentPanel.isConnected=false;
      let next=body.batchIndex+1;
      if(mode==='pending'&&calls.length===1)return {bulk:{status:'pending',nextBatch:0,totalAccounts:712,totalBatches:45,confirmedAccounts:0}};
      return {bulk:{status:next===45?'complete':'running',nextBatch:next,totalAccounts:712,totalBatches:45,confirmedAccounts:Math.min(712,next*16)}};
    },
    setTimeout:cb=>cb(),Promise,Math};
  const fn=vm.runInNewContext(snippet+'\nrentRunBulk',ctx);
  try{await fn(preview);}catch(e){if(mode!=='error')throw e;}
  return {calls,renders,ctx};
}
(async()=>{
  let a=await exercise('all');assert.deepEqual(a.calls,Array.from({length:45},(_,i)=>i));assert.equal(a.renders.at(-1).confirmedAccounts,712);
  a=await exercise('pending');assert.deepEqual(a.calls.slice(0,3),[0,0,1]);assert.equal(a.calls.length,46);
  a=await exercise('stop');assert.deepEqual(a.calls,[0]);assert.equal(a.ctx.rentStop.hidden,true);
  a=await exercise('detach');assert.deepEqual(a.calls,[0]);
  a=await exercise('error');assert.deepEqual(a.calls,[0,1]);assert.equal(a.ctx.rentStop.hidden,true);
  assert.ok(src.includes("if(!window.confirm(confirmText))return;"));
  console.log('Bulk rent queue, one approval, pending reconciliation, stop and network failure: PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
