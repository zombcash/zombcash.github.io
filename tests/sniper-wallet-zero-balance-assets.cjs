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
