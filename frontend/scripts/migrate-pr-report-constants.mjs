/**
 * Update PR report constants to use pr/shared.
 * Run: node frontend/scripts/migrate-pr-report-constants.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const prPageHooks = path.join(__dirname, '../src/regionAPI/pr/pageHooks');

const SHARED_IMPORT = `import {
  BRANCH_LOOKUP,
  BRAND_LOOKUP,
  COST_RIGHTS_NOTE,
  PRINTER_OPTIONS,
  PRODUCT_CODE_HINT,
  PRODUCT_GROUP_LOOKUP,
  PRODUCT_LOOKUP,
  THAI_MONTHS,
  VENDOR_LOOKUP,
  type PrinterType,
} from '@/regionAPI/pr/shared';
`;

const BLOCKS_TO_REMOVE = [
  /export const THAI_MONTHS = \[[\s\S]*?\];\n\n/g,
  /export type PrinterType = 'dot-matrix' \| 'laser';\n\n/g,
  /export const BRANCH_LOOKUP: Array<\{ code: string; name: string \}> = \[\];\n/g,
  /export const PRODUCT_GROUP_LOOKUP: Array<\{ code: string; name: string \}> = \[\];\n/g,
  /export const PRODUCT_LOOKUP: Array<\{ code: string; name: string \}> = \[\];\n/g,
  /export const VENDOR_LOOKUP: Array<\{ code: string; name: string \}> = \[\];\n/g,
  /export const BRAND_LOOKUP: Array<\{ code: string; name: string \}> = \[\];\n/g,
  /export const PRINTER_OPTIONS: Array<\{ id: PrinterType; label: string \}> = \[[\s\S]*?\];\n\n/g,
  /export const PRODUCT_CODE_HINT =\n    '[^']*';\n\n/g,
  /export const COST_RIGHTS_NOTE =\n    '[^']*';\n\n/g,
];

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const original = content;

  if (!content.includes('PRINTER_OPTIONS') && !content.includes('PrinterType')) {
    return false;
  }

  for (const pattern of BLOCKS_TO_REMOVE) {
    content = content.replace(pattern, '');
  }

  if (!content.includes("from '@/regionAPI/pr/shared'")) {
    content = SHARED_IMPORT + '\n' + content.replace(/^\s*/, '');
  }

  if (content === original) return false;
  fs.writeFileSync(filePath, content);
  return true;
}

let count = 0;
for (const entry of fs.readdirSync(prPageHooks, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const constantsPath = path.join(prPageHooks, entry.name, 'constants.ts');
  if (!fs.existsSync(constantsPath)) continue;
  if (processFile(constantsPath)) {
    console.log('MIGRATED:', entry.name);
    count++;
  }
}

console.log(`Done. Migrated ${count} PR constants files.`);
