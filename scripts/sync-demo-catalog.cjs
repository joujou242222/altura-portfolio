const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'backend/prisma/data/altura-catalog.json'));
fs.writeFileSync(path.join(root, 'data/demo-catalog.json'), source);
console.log('Synthetic demo catalog synchronized.');
