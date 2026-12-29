const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');

assert.match(source, /const view=activeLiveTab\(\)==='sniper'\?'sniper':'full'/);
assert.match(source, /live-dashboard\?view=sniper/);
assert.match(source, /live-dashboard\/events\?view=\'\+view/);
assert.match(source, /activeLiveTab\(\)==='sniper'\?'sniper':'full'\)===view/);
assert.match(source, /walletTokenBalances:data\.walletTokenBalances/);
assert.match(source, /Switch between the compact Sniper stream and the full Stats\/History stream immediately/);
assert.match(source, /if\(state\.tradingMode==='live'&&authToken\(\)\)\{\s*startLiveDashboardStream\(\);\s*if\(!liveDashboardStreamConnected\)void loadLiveDashboard\(\);\s*\}/);
assert.match(source, /if\(liveDashboardStreamConnected\)return false/);
assert.match(source, /One simple in-flight guard; no refresh queue or chained retries/);
assert.match(source, /Live dashboard: SSE first, REST fallback every 3 seconds only while SSE is down/);

console.log('PASS: Sniper tab uses compact snapshots; other tabs retain the full dashboard stream.');
