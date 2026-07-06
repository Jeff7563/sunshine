import fs from 'fs';
import path from 'path';

const root = path.resolve('src');
let count = 0;

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(ent.name)) {
      let c = fs.readFileSync(p, 'utf8');
      const n = c.replace(/from "@\/components\/setup\/([^'"]+)';/g, "from '@/components/setup/$1';");
      if (n !== c) {
        fs.writeFileSync(p, n);
        count++;
      }
    }
  }
}

walk(root);
console.log('fixed', count, 'files');
