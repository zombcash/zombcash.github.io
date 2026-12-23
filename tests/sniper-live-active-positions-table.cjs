const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');
const tableStart = source.indexOf("const table=make('table','zs-active-positions-table')");
assert.notEqual(tableStart, -1, 'Active Positions table renderer must exist');

const table = source.slice(tableStart, source.indexOf("if(historyMode&&state.liveHistoryLoading", tableStart));
assert.match(table, /const labels=state\\.lang==='ru'\\?\\['ТОКЕН','P\\/L','КАПИТАЛИЗАЦИЯ','ОТКРЫТА','БАЛАНС','ЦЕНА','SELL'\\]:\\['TOKEN','P\\/L','MARKET CAP','OPENED','BALANCE','PRICE','SELL'\\]/, 'RU/EN column order must show opened time instead of share');
assert.match(table, /const totalValue=visible\.reduce\(/, 'Portfolio total market value must be calculated');
assert.ok(table.includes("data.walletTokenBalances&&Array.isArray(data.walletTokenBalances.tokens)"), 'Table must consume the confirmed SPL balance snapshot');
assert.ok(table.includes("['fresh','stale'].includes(String(tokenSnapshot.freshness||''))"), 'Only fresh or bounded stale chain snapshots may override ledger quantities');
assert.ok(table.includes("return token?Math.max(0,Number(token.amount)||0):0"), 'A complete chain snapshot must show zero when a position mint has no token account');
assert.ok(table.includes("return Math.max(0,Number(p&&p.quantity)||0)"), 'Ledger quantity must remain the fallback when chain data is unavailable');
assert.match(table, /const pnl=mark\.fresh\?\(Number\(p\.realizedProceedsSol\)\|\|0\)\+\(value\|\|0\)-invested-\(Number\(p\.totalFeesSol\)\|\|0\):null/, 'P/L must include realized proceeds, current mark value, invested amount and fees');
assert.match(table, /const openedRaw=p\\.openedAt\\|\\|p\\.opened_at\\|\\|p\\.createdAt\\|\\|p\\.created_at/, 'Opened column must use the position opening timestamp');
assert.match(table, /const openedText=openedMs!=null\\?new Date\\(openedMs\\)\\.toLocaleTimeString/, 'Opened timestamp must be rendered as local time');
assert.doesNotMatch(table, /const share=value!=null/, 'The confusing share percentage must be removed from Active Positions');
assert.match(table, /activePositionCaps\[mint\]\|\|p\.marketCapUsd\|\|p\.market_cap_usd\|\|p\.fdvUsd\|\|p\.fdv_usd/, 'Market cap must fall back through snapshot cap fields and FDV');
assert.match(source, /for\(let i=0;i<mints\.length;i\+=30\)/, 'DexScreener requests must be batched in groups of at most 30');
assert.match(source, /Date\.now\(\)-activePositionCapsAt<15000/, 'Market-cap cache must retain its 15-second cooldown');
assert.match(source, /pair\.marketCap\|\|pair\.fdv/, 'DexScreener marketCap must fall back to FDV');

const sellStart = source.indexOf('async function submitManualLiveClose(positionId, button)');
assert.notEqual(sellStart, -1, 'One-click manual SELL handler must exist');
const sellEnd = source.indexOf('\n  function ', sellStart + 10);
const sellHandler = source.slice(sellStart, sellEnd === -1 ? source.length : sellEnd);
assert.match(sellHandler, /body:JSON\.stringify\(\{positionId\}\)/, 'SELL request must send only the positionId payload');
assert.doesNotMatch(sellHandler, /window\.confirm\s*\(/, 'Manual SELL must not require browser confirmation');

assert.match(table, /\['prepared','broadcasting','submitted','unknown'\]/, 'SELL must block prepared, broadcasting, submitted and unknown orders');
assert.match(table, /o\.status==='confirmed'&&!filledIds\.has\(String\(o\.id\)\)/, 'SELL must remain blocked until confirmed fill reconciliation');
assert.match(table, /sell\.disabled=pending\|\|p\.status==='sell_pending'\|\|!p\.id/, 'SELL must be disabled for pending, sell_pending or missing position IDs');
assert.match(table, /submitManualLiveClose\(String\(p\.id\|\|''\),sell\)/, 'SELL button must call the one-click handler');

console.log('Active Positions table regression checks passed.');
