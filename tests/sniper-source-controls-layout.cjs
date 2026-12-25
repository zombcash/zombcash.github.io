const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');

// Source keys and backend contract remain unchanged: this PR is a panel-only layout change.
for (const key of [
  "branch:'telegram_social',label:'TELEGRAM / SOCIAL · BRANCH MASTER'",
  "source:'telegram_public'",
  "source:'telegram_channel:solanatokensnew'",
  "source:'telegram_channel:pumpfunnewpools'",
  "source:'telegram_channel:solanadexscreeneralerts'",
  "source:'telegram_channel:solana_whales_tracker'",
  "source:'gmgn_telegram'",
  "branch:'pre_launch_entry'"
]) assert.ok(source.includes(key), 'Missing existing source definition: ' + key);

assert.match(source, /function discoverySourceGroup\(def\)/);
assert.match(source, /key:'telegram-master'/);
assert.match(source, /key:'telegram-channels'/);
assert.match(source, /key:'gmgn'/);
assert.match(source, /key:'pre-launch'/);
assert.match(source, /Pauses the whole Telegram \/ Social branch, including GMGN/);
assert.match(source, /Each channel can be enabled or paused separately/);

// Keep the existing endpoint and request body; no new bot API or trading behavior.
assert.match(source, /fetch\(AUTH_API\+'\/api\/sniper\/discovery-sources'/);
assert.match(source, /const body=\{branch:def\.branch,enabled:!discoverySourceValue\(def\)\}/);
assert.match(source, /button\.addEventListener\('click',\(\)=>saveDiscoverySource\(def\)\)/);
console.log('PASS: source controls are grouped visually; existing source keys and backend API contract are preserved.');
