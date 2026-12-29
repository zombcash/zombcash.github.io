const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');
const start = source.indexOf('const visibleOthers=others.filter(q=>{');
assert.notEqual(start, -1, 'non-SOL asset cards must be filtered against the confirmed balance snapshot');

const block = source.slice(start, source.indexOf("quoteSection.append(dashNode('h4'", start));
assert.match(block, /if\(!available\)return true/, 'unknown/unavailable balance must preserve cards');
assert.match(block, /if\(!asset\)return false/, 'a missing token account in a successful snapshot means zero balance');
assert.match(block, /return !Number\.isFinite\(amount\)\|\|amount!==0/, 'only explicit zero balances are hidden; malformed amounts remain visible');
assert.match(source, /quoteSection\.hidden=!visibleOthers\.length/, 'hide the entire section when every asset has zero balance');

console.log('sniper wallet zero-balance asset smoke: ok');

const parkedStart = source.indexOf('const visibleParkedPositions=latestParkedPositions;');
assert.notEqual(parkedStart, -1, 'every parked ledger position must remain visible');
const parkedBlock = source.slice(parkedStart, source.indexOf('visibleParkedPositions.forEach(p=>{', parkedStart));
assert.match(parkedBlock, /Missing\/zero RPC balance must never make the ledger position disappear/, 'visibility is controlled by the parked ledger, not RPC balances');
assert.match(source, /const blocked=parkedBusy\|\|!parkedPreviewReady\|\|!item\|\|!!lock\|\|local\?\.status==='pending'/, 'SELL/TRANSFER/BURN remain blocked without a confirmed balance');
assert.match(source, /const retainedParked=Array\.isArray\(cachedParkedArgs\?\.\[1\]\)\?cachedParkedArgs\[1\]:\[\]/, 'a transient balance API failure retains the last parked ledger snapshot');
assert.match(source, /Припаркованных позиций нет\./, 'empty state appears only when there are no parked ledger rows');
