import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('src');

const MODULE_MAP = {
  'salesConfirmAlert.tsx': 'alerts/salesConfirmAlert',
  'vehicleConfirmAlert.tsx': 'alerts/vehicleConfirmAlert',
  auditLogger: 'audit/auditLogger',
  logger: 'audit/logger',
  sweetalert: 'alerts/sweetalert',
  salesConfirmAlert: 'alerts/salesConfirmAlert',
  vehicleConfirmAlert: 'alerts/vehicleConfirmAlert',
  validation: 'core/validation',
  format: 'core/format',
  filterUtils: 'core/filterUtils',
  vat: 'core/vat',
  devAccess: 'core/devAccess',
  theme: 'ui/theme',
  iconMapper: 'ui/iconMapper',
  badge: 'ui/badge',
};

function buildReplacements() {
  const replacements = [];
  for (const [name, target] of Object.entries(MODULE_MAP)) {
    const escaped = name.replace('.', '\\.');
    replacements.push([
      new RegExp(`from ['"]@/utils/${escaped}['"]`, 'g'),
      `from '@/utils/${target}'`,
    ]);
    replacements.push([
      new RegExp(`import\\(['"]@/utils/${escaped}['"]\\)`, 'g'),
      `import('@/utils/${target}')`,
    ]);
    replacements.push([
      new RegExp(`from ['"](?:\\.\\./)+utils/${escaped}['"]`, 'g'),
      `from '@/utils/${target}'`,
    ]);
    replacements.push([
      new RegExp(`import\\(['"](?:\\.\\./)+utils/${escaped}['"]\\)`, 'g'),
      `import('@/utils/${target}')`,
    ]);
  }
  return replacements;
}

const REPLACEMENTS = buildReplacements();

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue;
      walk(full, files);
    } else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

let changed = 0;
for (const file of walk(ROOT)) {
  if (file.includes(`${path.sep}utils${path.sep}`) && file.endsWith('.mjs')) continue;
  let content = fs.readFileSync(file, 'utf8');
  let next = content;
  for (const [pattern, replacement] of REPLACEMENTS) {
    next = next.replace(pattern, replacement);
  }
  if (next !== content) {
    fs.writeFileSync(file, next);
    changed++;
  }
}

console.log(`Updated ${changed} files`);
