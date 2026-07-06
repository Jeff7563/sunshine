/**
 * Update imports from ST shared utils to src/utils.
 * Run: node frontend/scripts/fix-shared-utils-imports.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcRoot = path.join(__dirname, '../src');

const REPLACEMENTS = [
  [
    "from '@/regionAPI/st/pageHooks/shared/utils/auditLogger'",
    "from '@/utils/auditLogger'",
  ],
  [
    "from '@/features/parameters/shared/utils/auditLogger'",
    "from '@/utils/auditLogger'",
  ],
  [
    "from '@/regionAPI/st/pageHooks/shared/utils/formatDate'",
    "from '@/utils/format'",
  ],
];

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue;
      walk(full, files);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

let count = 0;
for (const file of walk(srcRoot)) {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;
  for (const [from, to] of REPLACEMENTS) {
    if (content.includes(from)) {
      content = content.replaceAll(from, to);
      changed = true;
    }
  }
  if (content.includes("from '@/utils/format'") && content.includes('formatDate')) {
    const next = content.replace(
      /import\s+\{\s*formatDate\s*\}\s+from\s+'@\/utils\/format'/g,
      "import { formatDateBuddhist as formatDate } from '@/utils/format'",
    );
    if (next !== content) {
      content = next;
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(file, content);
    console.log('UPDATED:', path.relative(srcRoot, file));
    count++;
  }
}

console.log(`Done. Updated ${count} files.`);
