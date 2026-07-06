import fs from 'fs';
import path from 'path';

const srcRoot = path.resolve('src');
const migratedRoot = path.join(srcRoot, 'regionAPI/_migrated');

function rel(p) {
  return path.relative(srcRoot, p).replace(/\\/g, '/');
}

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, files);
    else files.push(p);
  }
  return files;
}

function walkTs(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'node_modules') continue;
      walkTs(p, files);
    } else if (/\.(ts|tsx|mjs|js)$/.test(ent.name)) {
      files.push(p);
    }
  }
  return files;
}

/** Map regionAPI/_migrated/<subpath> → regionAPI/<dest> */
function resolveDest(migratedSub) {
  const norm = migratedSub.replace(/\\/g, '/');

  if (norm.startsWith('stock/utils/')) {
    return `regionAPI/st/pageHooks/shared/utils/${path.basename(norm)}`;
  }
  if (norm.startsWith('stock/stock-dashboard/')) {
    const rest = norm.replace('stock/stock-dashboard/', '');
    return `regionAPI/st/pageHooks/stock-dashboard/${rest}`;
  }
  if (norm === 'inquiry/types.ts') {
    return 'regionAPI/st/pageHooks/inquiry/types.ts';
  }
  if (norm.startsWith('inquiry/inquiry-vehicle-stock/')) {
    const rest = norm.replace('inquiry/inquiry-vehicle-stock/', '');
    return `regionAPI/st/pageHooks/inquiry/inquiry-vehicle-stock/${rest}`;
  }
  if (norm.startsWith('sales/utils/')) {
    return `regionAPI/sl/pageHooks/shared/utils/${path.basename(norm)}`;
  }
  if (norm.startsWith('sales/checker-site-visit/')) {
    const rest = norm.replace('sales/checker-site-visit/', '');
    return `regionAPI/sl/pageHooks/checker-site-visit/${rest}`;
  }
  if (norm.startsWith('sales/sales-dashboard/')) {
    const rest = norm.replace('sales/sales-dashboard/', '');
    return `regionAPI/sl/pageHooks/sales-dashboard/${rest}`;
  }
  if (norm.startsWith('premiums/')) {
    const sub = norm.replace('premiums/', '');
    if (sub.includes('/utils/')) {
      const [area, , file] = sub.split('/');
      // premiums/transfer/utils/transferUser.ts → area=transfer
      const parts = sub.split('/');
      const utilsIdx = parts.indexOf('utils');
      const areaPath = parts.slice(0, utilsIdx).join('_');
      const fileName = parts.slice(utilsIdx + 1).join('/');
      return `regionAPI/pr/pageHooks/${areaPath}/utils/${fileName}`;
    }
    // premiums/reports/movement-summary/constants.ts
    const fileName = path.basename(norm);
    const dir = path.dirname(norm).replace('premiums/', '').replace(/\//g, '_');
    return `regionAPI/pr/pageHooks/${dir}/${fileName}`;
  }
  if (norm.startsWith('parameters/')) {
    const sub = norm.replace('parameters/', '');
    if (sub.includes('/utils/')) {
      const parts = sub.split('/');
      const utilsIdx = parts.indexOf('utils');
      const area = parts.slice(0, utilsIdx).join('_');
      const fileName = parts.slice(utilsIdx + 1).join('/');
      return `regionAPI/parameters/pageHooks/${area}/utils/${fileName}`;
    }
    if (sub.includes('/constants/') || sub.endsWith('constants.ts')) {
      return `regionAPI/parameters/constants/${sub}`;
    }
  }
  if (norm.startsWith('report-builder/utils/')) {
    return `regionAPI/report-builder/utils/${path.basename(norm)}`;
  }

  return null;
}

const importMap = new Map();
const moved = [];
const skipped = [];

for (const file of walk(migratedRoot)) {
  const migratedRel = rel(file);
  const sub = migratedRel.replace('regionAPI/_migrated/', '');
  const destRel = resolveDest(sub);
  if (!destRel) {
    skipped.push(migratedRel);
    continue;
  }

  const destPath = path.join(srcRoot, destRel);
  const oldAlias = `@/${migratedRel.replace(/\.tsx?$/, '')}`;
  const newAlias = `@/${destRel.replace(/\.tsx?$/, '')}`;

  importMap.set(oldAlias, newAlias);
  importMap.set(migratedRel.replace(/\.tsx?$/, ''), destRel.replace(/\.tsx?$/, ''));

  if (!fs.existsSync(destPath)) {
    ensureDir(destPath);
    fs.copyFileSync(file, destPath);
    moved.push({ from: migratedRel, to: destRel });
  } else {
    // dest exists — prefer dest, just remap imports
    moved.push({ from: migratedRel, to: destRel, existing: true });
  }
}

// Fix internal imports inside moved report-builder utils (../types/schema)
for (const file of walk(path.join(srcRoot, 'regionAPI/report-builder/utils'))) {
  if (!fs.existsSync(file)) continue;
  let c = fs.readFileSync(file, 'utf8');
  const next = c.replace(
    /from ['"]\.\.\/types\/schema['"]/g,
    "from '@/regionAPI/report-builder/types/schema'",
  );
  if (next !== c) fs.writeFileSync(file, next);
}

let updated = 0;
for (const file of walkTs(srcRoot)) {
  if (file.includes(`${path.sep}_migrated${path.sep}`)) continue;
  let content = fs.readFileSync(file, 'utf8');
  let next = content;

  for (const [from, to] of importMap) {
    next = next.split(from).join(to);
  }

  // premiums pages: ./constants → regionAPI pr pageHooks
  if (next.includes("from './constants'") || next.includes('from "./constants"')) {
    const fileRel = rel(file).replace(/\\/g, '/');
    if (fileRel.startsWith('features/premiums/')) {
      const sub = fileRel
        .replace('features/premiums/', '')
        .replace(/\/pages\/.*$/, '')
        .replace(/\/components\/.*$/, '');
      const constantsPath = `@/regionAPI/pr/pageHooks/${sub.replace(/\//g, '_')}/constants`;
      next = next.replace(/from ['"]\.\/constants['"]/g, `from '${constantsPath}'`);
    }
  }

  // premiums components: ../constants
  if (file.includes(`${path.sep}features${path.sep}premiums${path.sep}`)) {
    const fileRel = rel(file).replace(/\\/g, '/');
    next = next.replace(
      /from ['"]\.\.\/constants['"]/g,
      () => {
        const sub = fileRel
          .replace('features/premiums/', '')
          .split('/components/')[0]
          .split('/pages/')[0];
        return `from '@/regionAPI/pr/pageHooks/${sub.replace(/\//g, '_')}/constants'`;
      },
    );
    // ../../stock/constants from gift-spare/depreciation
    next = next.replace(
      /from ['"]\.\.\/\.\.\/stock\/constants['"]/g,
      "from '@/regionAPI/pr/pageHooks/gift-spare_stock/constants'",
    );
  }

  if (next !== content) {
    fs.writeFileSync(file, next);
    updated++;
  }
}

// Remove _migrated folder
function rmDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) rmDir(p);
    else fs.unlinkSync(p);
  }
  fs.rmdirSync(dir);
}
rmDir(migratedRoot);

// Remove _migrated references from scripts
for (const script of ['scripts/fix-feature-imports.mjs', 'scripts/migrate-features-to-regionapi.mjs']) {
  const p = path.join(srcRoot, '..', script);
  if (!fs.existsSync(p)) continue;
  let c = fs.readFileSync(p, 'utf8');
  c = c.replace(/return path\.join\(srcRoot, 'regionAPI\/_migrated'[^;]+;/g,
    "// fallback removed — all paths must resolve explicitly\n  return null;");
  fs.writeFileSync(p, c);
}

console.log(JSON.stringify({ moved: moved.length, skipped, updatedImports: updated }, null, 2));
