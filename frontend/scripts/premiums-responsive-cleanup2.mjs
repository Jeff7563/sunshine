import fs from 'fs';
import path from 'path';

const root = path.resolve('src/features/premiums');

const replacements = [
  // Report sticky header action groups (not icon+label pairs inside cards)
  [
    '<div className="flex items-center gap-3">\n                    <button\n                        type="button"\n                        onClick={handleExportExcel}',
    '<div className="flex flex-wrap items-center gap-2 sm:gap-3">\n                    <button\n                        type="button"\n                        onClick={handleExportExcel}',
  ],
  [
    '<div className="flex items-center gap-3">\n                    <button\n                        onClick={handleExportExcel}',
    '<div className="flex flex-wrap items-center gap-2 sm:gap-3">\n                    <button\n                        onClick={handleExportExcel}',
  ],
  // Table body cells missed by first pass
  ['className="px-8 py-7', 'className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7'],
  // Table section headers
  ['className="p-8 border-b border-gray-50', 'className="p-4 sm:p-6 lg:p-8 border-b border-gray-50'],
  ['className="flex items-center justify-between border-b border-gray-50 bg-gray-50/30 p-8"', 'className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-gray-50 bg-gray-50/30 p-4 sm:p-6 lg:p-8"'],
  // Legacy filter cards
  ['border border-gray-100 p-10 shadow-sm', 'border border-gray-100 p-4 sm:p-6 lg:p-10 shadow-sm'],
  // Transfer page headers
  [
    '<div className="flex items-center gap-3">\n                    <button\n                        type="button"\n                        onClick={() => navigate',
    '<div className="flex flex-wrap items-center gap-2 sm:gap-3">\n                    <button\n                        type="button"\n                        onClick={() => navigate',
  ],
  // Empty state buttons
  ['mx-auto flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-8 py-3', 'mx-auto flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-2.5 sm:px-6 lg:px-8 lg:py-3'],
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
console.log('Pass 2 cleaned files:', changed);
