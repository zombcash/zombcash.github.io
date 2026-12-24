const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('sniper-demo.js', 'utf8');
const api = '/api/sniper/discovery-sources';

// Dedicated top-level branch: no source sub-key, no coupling to First Launch.
assert.match(source, /\{branch:'pre_launch_entry',label:'PRE-LAUNCH ENTRY · CREATE \/ BLOCK 0',ru:'РАННИЙ ВХОД · CREATE \/ ПЕРВЫЙ БЛОК'\}/);
assert.equal((source.match(/branch:'pre_launch_entry'/g) || []).length, 1);
assert.match(source, /const body=\{branch:def\.branch,enabled:!discoverySourceValue\(def\)\}/);
assert.match(source, /fetch\(AUTH_API\+'\/api\/sniper\/discovery-sources'/);
assert.match(source, /discoverySourceState=data\.branches\|\|discoverySourceState/);
assert.match(source, /data\.branches\|\|\{\}/);
assert.match(source, /append\(fieldHost,presetPanel,filterPanel,strategyPanel,discoverySourcePanel,settingsHint,strategySaveStatus\)/);

// The control is mounted in Settings, loads persisted state and is admin-gated.
assert.match(source, /loadDiscoverySourceSettings\(\);/);
assert.match(source, /if\(response\.status===403\)/);
assert.match(source, /button\.addEventListener\('click',\(\)=>saveDiscoverySource\(def\)\)/);
assert.ok(source.includes(api));
console.log('PASS: Pre-Launch Entry has an independent Live Settings toggle using the persisted admin API.');
