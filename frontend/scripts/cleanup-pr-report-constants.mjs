/**
 * Clean duplicate exports from PR report constants after shared migration.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const prPageHooks = path.join(__dirname, '../src/regionAPI/pr/pageHooks');

const REMOVALS = [
  /export type PrinterType = 'dot-matrix' \| 'laser';\n\n/g,
  /export const BRANCH_LOOKUP: Array<\{ code: string; name: string \}> = \[\];\n/g,
  /export const PRODUCT_GROUP_LOOKUP: Array<\{ code: string; name: string \}> = \[\];\n/g,
  /export const PRODUCT_LOOKUP: Array<\{ code: string; name: string \}> = \[\];\n/g,
  /export const VENDOR_LOOKUP: Array<\{ code: string; name: string \}> = \[\];\n/g,
  /export const BRAND_LOOKUP: Array<\{ code: string; name: string \}> = \[\];\n/g,
  /export const PRINTER_OPTIONS: Array<\{ id: PrinterType; label: string \}> = \[[\s\S]*?\];\n\n/g,
  /export const PRODUCT_CODE_HINT =\n    '[^']*';\n/g,
  /export const COST_RIGHTS_NOTE =\n    '[^']*';\n\n/g,
];

let count = 0;
for (const entry of fs.readdirSync(prPageHooks, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const filePath = path.join(prPageHooks, entry.name, 'constants.ts');
  if (!fs.existsSync(filePath)) continue;
  let content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes("from '@/regionAPI/pr/shared'")) continue;
  const original = content;
  for (const pattern of REMOVALS) {
    content = content.replace(pattern, '');
  }
  if (!content.includes('export { BRANCH_LOOKUP') && content.includes('BRANCH_LOOKUP')) {
    const reexports = [];
    for (const sym of ['BRANCH_LOOKUP', 'PRODUCT_GROUP_LOOKUP', 'PRODUCT_LOOKUP', 'VENDOR_LOOKUP', 'BRAND_LOOKUP', 'PRINTER_OPTIONS', 'PRODUCT_CODE_HINT', 'COST_RIGHTS_NOTE', 'THAI_MONTHS']) {
      if (content.includes(sym) && !content.includes(`export const ${sym}`) && !content.includes(`export { ${sym}`)) {
        reexports.push(sym);
      }
    }
    if (reexports.length) {
      const importEnd = content.indexOf("from '@/regionAPI/pr/shared';") + "from '@/regionAPI/pr/shared';".length;
      const insert = `\n\nexport { ${reexports.join(', ')} };`;
      content = content.slice(0, importEnd) + insert + content.slice(importEnd);
    }
  }
  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('CLEANED:', entry.name);
    count++;
  }
}
console.log(`Done. Cleaned ${count} files.`);
