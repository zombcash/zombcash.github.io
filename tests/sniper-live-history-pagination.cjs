const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');

assert.match(source, /async function loadLiveDashboardHistory\(reset=false\)/);
assert.match(source, /activeLiveTab\(\)!=='history'/);
assert.match(source, /\/api\/sniper\/live-dashboard\/history\?/);
assert.match(source, /query\.set\('before_closed_at'/);
assert.match(source, /query\.set\('before_id'/);
assert.match(source, /limit:'30'/);
assert.match(source, /state\.liveHistoryItems=existing\.concat\(incoming\)/);
assert.match(source, /state\.liveHistoryHasMore=data\.hasMore===true/);
assert.match(source, /state\.liveHistoryCursor=data\.nextCursor/);
assert.match(source, /visible=historyMode\?\(Array\.isArray\(state\.liveHistoryItems\)/);
assert.match(source, /if\(historyMode&&state\.liveHistoryHasMore\)/);
assert.match(source, /loadLiveDashboardHistory\(false\)/);
assert.doesNotMatch(source.slice(source.indexOf('function applyLiveDashboardSnapshot'),source.indexOf('async function loadLiveDashboard(force=false)')), /live-dashboard\/history/);
assert.doesNotMatch(source, /state\.liveHistoryItems\s*=\s*\(Array\.isArray\(data\.positions\)/);

console.log('PASS: closed trades load only on History demand and use 30-row cursor pagination.');
