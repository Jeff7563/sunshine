import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('src');
const pageHooksDir = path.join(ROOT, 'regionAPI/st/pageHooks');
const stDir = path.join(ROOT, 'regionAPI/st');

const MODULE_MAP = {
  inquiry: 'st_inquiry_ui',
  shared: 'st_excel_utils',
};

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

// Step 1: Copy modules (skip stock-dashboard - duplicate of st_stock_dashboard)
for (const [from, to] of Object.entries(MODULE_MAP)) {
  const src = path.join(pageHooksDir, from);
  const dest = path.join(stDir, to);
  if (!fs.existsSync(src)) {
    console.warn(`Skip missing: ${from}`);
    continue;
  }
  if (fs.existsSync(dest)) {
    console.warn(`Skip existing: ${to}`);
    continue;
  }
  fs.cpSync(src, dest, { recursive: true });
  console.log(`Copied ${from} → ${to}`);
}

// Step 2: Replacements
const replacements = [];
for (const [from, to] of Object.entries(MODULE_MAP)) {
  replacements.push([`@/regionAPI/st/pageHooks/${from}`, `@/regionAPI/st/${to}`]);
}

// stock-dashboard was duplicate - redirect to st_stock_dashboard
replacements.push([
  '@/regionAPI/st/pageHooks/stock-dashboard',
  '@/regionAPI/st/st_stock_dashboard',
]);

// Deprecated shims → canonical paths
replacements.push(
  ['@/regionAPI/st/pageHooks/shared/usePagination', '@/regionAPI/hooks/usePagination'],
  ['@/regionAPI/st/pageHooks/shared/useVehicleMaster', '@/regionAPI/st/st_stock_vehicle/hook'],
);

const stringReplacements = replacements.sort((a, b) => b[0].length - a[0].length);

let changed = 0;
for (const file of walk(ROOT)) {
  if (file.includes(`${path.sep}scripts${path.sep}`) && file.endsWith('.mjs')) continue;
  let content = fs.readFileSync(file, 'utf8');
  let next = content;
  for (const [from, to] of stringReplacements) {
    next = next.split(from).join(to);
  }
  if (next !== content) {
    fs.writeFileSync(file, next);
    changed++;
  }
}
console.log(`Updated imports in ${changed} files`);

// Step 3: Create index.ts barrels
const indexTemplates = {
  st_inquiry_ui: `export * from './hooks';\nexport * from './types';\nexport * from './types.components';\nexport * from './useInquiry';\nexport * from './useInquiryInTransit';\nexport * from './useInquirySellableStock';\nexport * from './useStockOnDate';\nexport * from './useInquiryByReceivingDate';\nexport * from './useVehicleStockInquiry';\n`,
  st_excel_utils: `export * from './utils/excelUtils';\n`,
};

for (const [entity, content] of Object.entries(indexTemplates)) {
  const indexPath = path.join(stDir, entity, 'index.ts');
  const entityDir = path.join(stDir, entity);
  if (fs.existsSync(entityDir) && !fs.existsSync(indexPath)) {
    // Only export files that exist
    const lines = content
      .split('\n')
      .filter((line) => {
        const m = line.match(/from '\.\/(.+)'/);
        if (!m) return false;
        const target = m[1].replace(/\/index$/, '');
        return (
          fs.existsSync(path.join(entityDir, `${target}.ts`)) ||
          fs.existsSync(path.join(entityDir, `${target}.tsx`)) ||
          fs.existsSync(path.join(entityDir, target, 'index.ts'))
        );
      });
    if (lines.length > 0) {
      fs.writeFileSync(indexPath, `${lines.join('\n')}\n`);
      console.log(`Created ${entity}/index.ts`);
    }
  }
}

// Fix inquiry hooks index if exists
const inquiryHooksIndex = path.join(stDir, 'st_inquiry_ui', 'index.ts');
if (fs.existsSync(path.join(stDir, 'st_inquiry_ui')) && !fs.existsSync(inquiryHooksIndex)) {
  const inquiryDir = path.join(stDir, 'st_inquiry_ui');
  const hookFiles = fs
    .readdirSync(inquiryDir)
    .filter((f) => f.startsWith('use') && f.endsWith('.ts'));
  const lines = hookFiles.map((f) => `export * from './${f.replace('.ts', '')}';`);
  if (fs.existsSync(path.join(inquiryDir, 'types.ts'))) lines.push(`export * from './types';`);
  if (fs.existsSync(path.join(inquiryDir, 'types.components.ts'))) {
    lines.push(`export * from './types.components';`);
  }
  if (fs.existsSync(path.join(inquiryDir, 'inquiry-vehicle-stock'))) {
    lines.push(`export * from './inquiry-vehicle-stock/constants';`);
    lines.push(`export * from './inquiry-vehicle-stock/utils/vehicleDataMapper';`);
  }
  fs.writeFileSync(inquiryHooksIndex, `${lines.join('\n')}\n`);
}

// Step 4: Delete pageHooks
if (fs.existsSync(pageHooksDir)) {
  fs.rmSync(pageHooksDir, { recursive: true, force: true });
  console.log('Deleted regionAPI/st/pageHooks');
}

console.log('ST migration complete');
