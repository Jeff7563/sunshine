import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('src');
const pageHooksDir = path.join(ROOT, 'regionAPI/pr/pageHooks');
const prDir = path.join(ROOT, 'regionAPI/pr');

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

function toPrEntity(name) {
  return `pr_${name.replace(/-/g, '_')}`;
}

// Build MODULE_MAP from pageHooks subdirectories
const MODULE_MAP = {};
if (fs.existsSync(pageHooksDir)) {
  for (const entry of fs.readdirSync(pageHooksDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      MODULE_MAP[entry.name] = toPrEntity(entry.name);
    }
  }
}

console.log(`PR modules to migrate: ${Object.keys(MODULE_MAP).length}`);

// Step 1: Copy pageHooks modules to pr_* folders
for (const [from, to] of Object.entries(MODULE_MAP)) {
  const src = path.join(pageHooksDir, from);
  const dest = path.join(prDir, to);
  if (!fs.existsSync(src)) continue;
  if (fs.existsSync(dest)) {
    console.warn(`Skip existing: ${to}`);
    continue;
  }
  fs.cpSync(src, dest, { recursive: true });
  console.log(`Copied ${from} → ${to}`);
}

// Step 1b: Migrate pr_freebie/pageHooks and pr_promotion/pageHooks → hooks/
const nestedHooks = [
  { entity: 'pr_freebie', folder: 'pageHooks' },
  { entity: 'pr_promotion', folder: 'pageHooks' },
];

for (const { entity, folder } of nestedHooks) {
  const src = path.join(prDir, entity, folder);
  const dest = path.join(prDir, entity, 'hooks');
  if (fs.existsSync(src) && !fs.existsSync(dest)) {
    fs.cpSync(src, dest, { recursive: true });
    console.log(`Copied ${entity}/${folder} → ${entity}/hooks`);
  }
}

// Step 2: Build replacements
const replacements = [];
for (const [from, to] of Object.entries(MODULE_MAP)) {
  replacements.push([`@/regionAPI/pr/pageHooks/${from}`, `@/regionAPI/pr/${to}`]);
}

replacements.push(
  ['@/regionAPI/pr/pr_freebie/pageHooks', '@/regionAPI/pr/pr_freebie/hooks'],
  ['@/regionAPI/pr/pr_promotion/pageHooks', '@/regionAPI/pr/pr_promotion/hooks'],
);

for (const [from, to] of Object.entries(MODULE_MAP)) {
  const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  replacements.push([
    new RegExp(`from ['"]\\.\\./\\.\\./${escaped}/`, 'g'),
    `from '@/regionAPI/pr/${to}/`,
  ]);
  replacements.push([
    new RegExp(`from ['"]\\.\\./${escaped}/`, 'g'),
    `from '@/regionAPI/pr/${to}/`,
  ]);
}

const stringReplacements = replacements
  .filter((r) => typeof r[0] === 'string')
  .sort((a, b) => b[0].length - a[0].length);
const regexReplacements = replacements.filter((r) => r[0] instanceof RegExp);

let changed = 0;
for (const file of walk(ROOT)) {
  if (file.includes(`${path.sep}scripts${path.sep}`) && file.endsWith('.mjs')) continue;
  let content = fs.readFileSync(file, 'utf8');
  let next = content;
  for (const [from, to] of stringReplacements) {
    next = next.split(from).join(to);
  }
  for (const [pattern, to] of regexReplacements) {
    next = next.replace(pattern, to);
  }
  if (next !== content) {
    fs.writeFileSync(file, next);
    changed++;
  }
}
console.log(`Updated imports in ${changed} files`);

// Step 3: Create index.ts for each new pr_* entity (minimal barrel)
for (const [, to] of Object.entries(MODULE_MAP)) {
  const entityDir = path.join(prDir, to);
  const indexPath = path.join(entityDir, 'index.ts');
  if (!fs.existsSync(entityDir) || fs.existsSync(indexPath)) continue;

  const exports = [];
  if (fs.existsSync(path.join(entityDir, 'index.ts'))) continue;
  // Check for common subfolders/files
  for (const sub of ['hooks', 'types.ts', 'constants.ts', 'usePremiumsBacklog.ts']) {
    const subPath = path.join(entityDir, sub);
    if (fs.existsSync(subPath)) {
      if (sub.endsWith('.ts')) {
        exports.push(`export * from './${sub.replace('.ts', '')}';`);
      } else if (sub === 'hooks' && fs.existsSync(path.join(subPath, 'index.ts'))) {
        exports.push(`export * from './hooks';`);
      }
    }
  }
  // Export all top-level ts files
  for (const entry of fs.readdirSync(entityDir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.ts') && entry.name !== 'index.ts') {
      const base = entry.name.replace('.ts', '');
      if (!exports.some((e) => e.includes(`'./${base}'`))) {
        exports.push(`export * from './${base}';`);
      }
    }
  }
  if (exports.length > 0) {
    fs.writeFileSync(indexPath, `${exports.join('\n')}\n`);
    console.log(`Created ${to}/index.ts`);
  }
}

// Update pr_freebie and pr_promotion index to export hooks
for (const entity of ['pr_freebie', 'pr_promotion']) {
  const indexPath = path.join(prDir, entity, 'index.ts');
  if (!fs.existsSync(indexPath)) continue;
  let content = fs.readFileSync(indexPath, 'utf8');
  if (!content.includes("export * from './hooks'")) {
    content = content.trimEnd() + "\nexport * from './hooks';\n";
    fs.writeFileSync(indexPath, content);
  }
  // Remove pageHooks export if present
  content = fs.readFileSync(indexPath, 'utf8');
  content = content.replace(/export \* from '\.\/pageHooks';\n?/g, '');
  fs.writeFileSync(indexPath, content);
}

// Step 4: Update pr/index.ts - remove pageHooks export
const prIndexPath = path.join(prDir, 'index.ts');
if (fs.existsSync(prIndexPath)) {
  let prIndex = fs.readFileSync(prIndexPath, 'utf8');
  prIndex = prIndex.replace(/export \* from '\.\/pageHooks';\n?/g, '');
  fs.writeFileSync(prIndexPath, prIndex);
  console.log('Updated pr/index.ts');
}

// Step 5: Delete pageHooks
if (fs.existsSync(pageHooksDir)) {
  fs.rmSync(pageHooksDir, { recursive: true, force: true });
  console.log('Deleted regionAPI/pr/pageHooks');
}

// Delete nested pageHooks folders
for (const { entity, folder } of nestedHooks) {
  const nested = path.join(prDir, entity, folder);
  if (fs.existsSync(nested)) {
    fs.rmSync(nested, { recursive: true, force: true });
    console.log(`Deleted ${entity}/${folder}`);
  }
}

console.log('PR migration complete');
