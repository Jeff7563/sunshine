import fs from 'fs';
import path from 'path';

const root = path.resolve('src/features/premiums');

const replacements = [
  ['flex min-h-full flex-col overflow-hidden bg-white', 'flex min-h-full flex-col bg-white xl:overflow-hidden'],
  [
    'sticky top-0 z-10 flex shrink-0 items-center justify-between gap-4 border-b border-gray-200 bg-white px-8 py-4',
    'sticky top-0 z-10 flex shrink-0 flex-col gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:gap-4 md:flex-row md:items-center md:justify-between md:px-6 md:py-4 lg:px-8',
  ],
  ['flex flex-1 items-center gap-4', 'flex min-w-0 flex-1 items-center gap-2 sm:gap-4'],
  ['<div className="h-6 w-px bg-gray-200" />', '<div className="hidden h-6 w-px bg-gray-200 sm:block" />'],
  [
    'flex-1 overflow-hidden">\n                <div className="grid h-full grid-cols-[minmax(0,1fr)_320px] overflow-hidden">',
    'flex-1 xl:overflow-hidden">\n                <div className="flex flex-col xl:grid xl:h-full xl:grid-cols-[minmax(0,1fr)_320px] xl:overflow-hidden">',
  ],
  [
    'ref={scrollRef} className="overflow-y-auto px-8 py-6">',
    'ref={scrollRef} className="order-2 overflow-y-auto px-4 py-4 md:px-6 md:py-6 lg:px-8 xl:order-1">',
  ],
  [
    'className="overflow-y-auto border-l border-gray-200 bg-white px-6 py-6 print:hidden">',
    'className="order-1 border-b border-gray-200 bg-white px-4 py-4 md:px-6 md:py-6 xl:order-2 xl:border-b-0 xl:border-l xl:overflow-y-auto print:hidden">',
  ],
  [
    '<div className="flex items-center gap-3">\n                    <Button',
    '<div className="flex flex-wrap items-center gap-2 sm:gap-3">\n                    <Button',
  ],
  ['p-8 bg-slate-50/50 min-h-screen', 'p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen'],
  ['max-w-[1600px] mx-auto space-y-8', 'max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8'],
  ['bg-white p-8 rounded-[2.5rem]', 'bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem]'],
  ['px-8 py-7 text-sm', 'px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm'],
  ['px-8 py-6 text-sm font-semibold', 'px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold'],
  ['rounded-[40px] border border-gray-100', 'rounded-2xl sm:rounded-[2rem] lg:rounded-[40px] border border-gray-100'],
  ['min-w-[700px]', 'min-w-[560px] sm:min-w-[700px]'],
  [
    '<div className="grid h-full grid-cols-[minmax(0,1fr)_320px] overflow-hidden">',
    '<div className="flex flex-col xl:grid xl:h-full xl:grid-cols-[minmax(0,1fr)_320px] xl:overflow-hidden">',
  ],
  ['px-8 py-5', 'px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5'],
  ['rounded-2xl p-8 bg-white', 'rounded-2xl p-4 sm:p-6 lg:p-8 bg-white'],
  ['rounded-[32px] border border-gray-100 p-8', 'rounded-2xl sm:rounded-[32px] border border-gray-100 p-4 sm:p-6 lg:p-8'],
  ['p-8 rounded-[32px]', 'p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[32px]'],
  ['px-8 py-3 bg-white', 'px-4 py-2.5 sm:px-6 lg:px-8 lg:py-3 bg-white'],
  ['px-8 py-6 text-right', 'px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-right'],
  ['px-8 py-6 text-center', 'px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-center'],
  ['px-8 py-2.5', 'px-4 py-2.5 sm:px-6 lg:px-8'],
  [
    'bg-white p-8 border border-gray-100 rounded-[2.5rem] shadow-sm flex items-center justify-between',
    'bg-white p-4 sm:p-6 lg:p-8 border border-gray-100 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] shadow-sm flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between',
  ],
  [
    'group bg-white p-8 rounded-[32px] border border-gray-100',
    'group bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[32px] border border-gray-100',
  ],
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
    console.log(path.relative(root, file));
  }
}
console.log('Updated files:', changed);
