const fs=require('fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/../sniper-demo.js','utf8');
const init=src.slice(src.indexOf("const tokenSection=dashNode"),src.indexOf("const actionNames=",src.indexOf("const tokenSection=dashNode")));
const model=src.slice(src.indexOf('const tokenRaw='),src.indexOf('const readableError='));
const render=src.slice(src.indexOf('function renderQuoteAssets('),src.indexOf('if(!document.getElementById(\'zs-wallet-token-styles\'))',src.indexOf('function renderQuoteAssets(')));
const node=(tag,cls='',text='')=>({tag,cls,textContent:text,childNodes:[],attrs:{},events:{},append(...n){this.childNodes.push(...n)},prepend(...n){this.childNodes.unshift(...n)},replaceChildren(...n){this.childNodes=n},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.events[k]=v}});
const result=new Function('dashNode',`
const state={lang:'ru',tradingMode:'live',liveDashboard:{quoteReceipts:[]}},token='mock',authToken=()=>token,WRAPPED_SOL='wsol',walletText=()=>'',assetName=(m,f)=>f||m,assetValue=(m,a)=>'Нет котировки';
let latestParkedPositions=[],parkedBusy=false,quoteBusy=false,parkedPreviewReady=false,cachedParkedArgs=null;
const receipts={items:new Map()},quoteOperations={items:new Map()},pendingFor=()=>null,actionNames={sell:'Продать',transfer:'Передать',burn:'Сжечь'},receiptLabels={},liveTrading={liveArmed:false},withdrawalEnabled=true,burnReady=()=>false,renderReceipts=()=>{},addLinks=()=>{},runQuoteConversion=()=>{},runExternalBurn=()=>{},runParkedAction=()=>{},checkBurn=()=>{};
`+init+model+render+`
const tok=(mint,origin)=>({mint,amount:'10.25',rawAmount:'10250000',decimals:6,accounts:1,provenance:{mint,origin,evidenceRaw:'10250000',evidenceDecimals:6,burnPending:false,pending:false,available:origin==='sale_receipt'?'10.25':'0',received:'10.25'}});
const tokens=[tok('sale','sale_receipt'),tok('external','external_transfer'),tok('recovered','recovery_buy'),tok('unknown','unverified'),tok('protected','active_position'),tok('parked','active_position')];
const positions=[{position_id:'p1',mint:'parked',position_status:'parked',quantity:'10.25',token_symbol:'PARK',parked_reason:'automatic_exit_unavailable'}];
renderTokenBalances(tokens,positions,'',true,'',true,[],true,true);
return {renderTokenBalances,tokens,positions,assetsTab,cleanupTab,quoteSection,cleanupSection,quoteList,cleanupOtherList,tokenList};
`)(node);
const {assetsTab,cleanupTab,quoteSection,cleanupSection,quoteList,cleanupOtherList,tokenList}=result;
assert.ok(assetsTab.textContent.endsWith('2'));
assert.ok(cleanupTab.textContent.endsWith('3'));
assert.equal(quoteList.childNodes.length,2);
assert.equal(cleanupOtherList.childNodes.length,2);
assert.equal(tokenList.childNodes.length,1);
assert.equal(quoteSection.hidden,false);assert.equal(cleanupSection.hidden,true);
cleanupTab.events.click();assert.equal(quoteSection.hidden,true);assert.equal(cleanupSection.hidden,false);
result.renderTokenBalances(result.tokens.filter(x=>x.mint!=='parked'),result.positions,'',true,'',true,[],true,true);
assert.equal(tokenList.childNodes.length,0);assert.ok(cleanupTab.textContent.endsWith('2'));assert.equal(cleanupSection.hidden,false);
console.log('Two-group rendering, protected positions excluded, active tab retained, confirmed zero removed: PASS.');
