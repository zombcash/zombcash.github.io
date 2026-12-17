const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '..', 'sniper-demo.js'), 'utf8');

if (!source.includes("id='zs-exclude-mayhem'")) {
  throw new Error('Mayhem exclusion checkbox must have a stable id');
}
if (!source.includes("AUTH_API+'/api/sniper/settings/mayhem'")) {
  throw new Error('Mayhem preference must be persisted through the authenticated API');
}
if (!source.includes("state.excludeMayhem=data.trading.excludeMayhem")) {
  throw new Error('Mayhem preference must be restored from the saved account settings');
}
if (!source.includes("if(state.excludeMayhem&&item.isMayhem===true)return false;")) {
  throw new Error('Mayhem exclusion must filter displayed candidates');
}
if (!source.includes("if(state.excludeMayhem&&c.isMayhem===true)return false;")) {
  throw new Error('Mayhem exclusion must filter automatic Paper candidates');
}

console.log('Sniper Mayhem preference UI checks passed.');
