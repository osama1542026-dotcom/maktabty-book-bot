// Builds the Worker bundle: catalog line from 2-worker.js + app.js
const fs = require('fs');
const base = fs.readFileSync('2-worker.js', 'utf8');
const nl = base.indexOf('\n');
const raw = base.slice(0, nl);
const app = fs.readFileSync('app.js', 'utf8');
fs.writeFileSync('bundle.js', raw + '\n' + app);
console.log('bundle.js bytes', Buffer.byteLength(raw + '\n' + app));
