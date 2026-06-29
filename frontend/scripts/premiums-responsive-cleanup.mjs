import fs from 'fs';
import path from 'path';

const root = path.resolve('src/features/premiums');

const replacements = [
  ['p-4 sm:p-6 lg:p-4 sm:p-6 lg:p-8', 'p-4 sm:p-6 lg:p-8'],
  [
    'rounded-2xl sm:rounded-[2rem] lg:rounded-2xl sm:rounded-[2rem] lg:rounded-[40px]',
    'rounded-2xl sm:rounded-[2rem] lg:rounded-[40px]',
  ],
  [
    'overflow-hidden rounded-2xl sm:rounded-[2rem] lg:rounded-2xl sm:rounded-[2rem] lg:rounded-[40px]',
    'overflow-hidden rounded-2xl sm:rounded-[2rem] lg:rounded-[40px]',
  ],
  [
    'mt-8 rounded-2xl sm:rounded-[2rem] lg:rounded-2xl sm:rounded-[2rem] lg:rounded-[40px]',
    'mt-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[40px]',
  ],
  [
    'bg-white rounded-2xl sm:rounded-[2rem] lg:rounded-2xl sm:rounded-[2rem] lg:rounded-[40px]',
    'bg-white rounded-2xl sm:rounded-[2rem] lg:rounded-[40px]',
  ],
  ['flex-1 overflow-hidden">', 'flex-1 xl:overflow-hidden">'],
];

function walk(dir, files = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, files);
    else if (/\.(tsx|ts)$/.test(ent.name)) files.push(p);
  }
  return files;
}

let changed = 0;
for (const file of walk(root)) {
  const src = fs.readFileSync(file, 'utf8');
  let next = src;
  for (const [from, to] of replacements) next = next.split(from).join(to);
  if (next !== src) {
    fs.writeFileSync(file, next, 'utf8');
    changed++;
  }
}
console.log('Cleaned files:', changed);
