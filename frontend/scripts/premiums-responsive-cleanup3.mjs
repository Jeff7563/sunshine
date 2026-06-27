import fs from 'fs';
import path from 'path';

const root = path.resolve('src/features/premiums');

const replacements = [
  ['flex items-center justify-center p-8', 'flex items-center justify-center p-4 sm:p-6 lg:p-8'],
  ['min-w-[700px]', 'min-w-[560px] sm:min-w-[700px]'],
  ['min-w-[560px] sm:min-w-[560px] sm:min-w-[700px]', 'min-w-[560px] sm:min-w-[700px]'],
  ['p-8 bg-[#f8fafc] min-h-screen', 'p-4 sm:p-6 lg:p-8 bg-[#f8fafc] min-h-screen'],
  ['p-8 bg-white min-h-screen', 'p-4 sm:p-6 lg:p-8 bg-white min-h-screen'],
  ['bg-white p-8 rounded-[2rem]', 'bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem]'],
  ['bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8', 'bg-white rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm p-4 sm:p-6 lg:p-8'],
  ['rounded-3xl border border-gray-100 bg-white p-8 shadow-sm', 'rounded-2xl sm:rounded-3xl border border-gray-100 bg-white p-4 sm:p-6 lg:p-8 shadow-sm'],
  ['rounded-[2.5rem] border border-gray-100 bg-white p-8 shadow-sm', 'rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-gray-100 bg-white p-4 sm:p-6 lg:p-8 shadow-sm'],
  ['p-8 border-b border-slate-100 flex justify-between', 'p-4 sm:p-6 lg:p-8 border-b border-slate-100 flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center'],
  ['p-8 bg-white border-b border-slate-50', 'p-4 sm:p-6 lg:p-8 bg-white border-b border-slate-50'],
  ['p-8 space-y-6', 'p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6'],
  ['w-full max-w-2xl mx-4 p-8 animate-in', 'w-full max-w-2xl mx-2 sm:mx-4 p-4 sm:p-6 lg:p-8 animate-in'],
  ['p-8 bg-[#1a1a1a] flex justify-between', 'p-4 sm:p-6 lg:p-8 bg-[#1a1a1a] flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center'],
  ['space-y-8 relative overflow-hidden text-left bg-white p-8 rounded-[2rem]', 'space-y-6 sm:space-y-8 relative overflow-hidden text-left bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem]'],
];

function walk(dir, files = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, files);
    else if (/\.tsx$/.test(ent.name)) files.push(p);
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
console.log('Pass 3 cleaned files:', changed);
