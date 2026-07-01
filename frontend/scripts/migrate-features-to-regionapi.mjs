import fs from 'fs';
import path from 'path';

const srcRoot = path.resolve('src');
const featuresRoot = path.join(srcRoot, 'features');

const INQUIRY_TYPE_MAP = {
  'inquiry-by-conditions': 'st_inquiry_by_conditions',
  'inquiry-sellable-stock': 'st_inquiry_sellable_stock',
  'inquiry-vehicle-stock': 'st_inquiry_vehicle_stock',
  'stock-on-date': 'st_inquiry_stock_on_date',
  'inquiry-by-receiving-date': 'st_inquiry_by_receiving_date',
  'inquiry-in-transit': 'st_inquiry_in_transit',
};

const STOCK_TYPE_SHIMS = new Set([
  'features/stock/types.ts',
  'features/stock/pd/stock-receive/types.ts',
  'features/stock/pd/stock-cost/types.ts',
  'features/stock/pd/stock-extras/types.ts',
  'features/stock/pd/stock-repair/types.ts',
  'features/stock/tf/stock-transfer/types.ts',
  'features/stock/tf/stock-recall/types.ts',
  'features/stock/stock-dashboard/types.ts',
]);

function rel(p) {
  return path.relative(srcRoot, p).replace(/\\/g, '/');
}

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function isDeprecatedReexport(content) {
  return /@deprecated/i.test(content) && /regionAPI\/st\//.test(content);
}

function resolveDest(featureRel) {
  const norm = featureRel.replace(/\\/g, '/');

  if (STOCK_TYPE_SHIMS.has(norm)) return null;

  if (norm.startsWith('features/auth/hooks/')) {
    if (norm.endsWith('useAuth.tsx')) return null;
    return path.join(srcRoot, 'regionAPI/auth', path.basename(featureRel));
  }

  if (norm === 'features/auth/types.ts') return null;

  if (norm.startsWith('features/inquiry/')) {
    if (norm.includes('/hooks/')) {
      return path.join(srcRoot, 'regionAPI/st/pageHooks/inquiry', path.basename(featureRel));
    }
    if (norm.endsWith('/types.ts')) {
      const parts = norm.split('/');
      const sub = parts[2];
      if (sub === 'inquiry') {
        return path.join(srcRoot, 'regionAPI/st/pageHooks/inquiry/types.ts');
      }
      const apiModule = INQUIRY_TYPE_MAP[sub];
      if (apiModule) {
        return path.join(srcRoot, 'regionAPI/st', apiModule, 'types.ts');
      }
    }
  }

  if (norm.startsWith('features/sales/checker-site-visit/')) {
    const base = path.join(srcRoot, 'regionAPI/sl/pageHooks/checker-site-visit');
    if (norm.endsWith('/types.ts')) return path.join(base, 'types.ts');
    if (norm.endsWith('/store.ts')) return path.join(base, 'store.ts');
    if (norm.includes('/hooks/')) return path.join(base, 'hooks', path.basename(featureRel));
  }

  if (norm.startsWith('features/sales/')) {
    const subPath = norm.replace('features/sales/', '');
    if (subPath.includes('/hooks/') || subPath.includes('/hook/')) {
      const parts = subPath.split('/');
      const area = parts[0];
      return path.join(srcRoot, 'regionAPI/sl/pageHooks', area, 'hooks', path.basename(featureRel));
    }
    if (subPath.endsWith('/type.ts') || subPath === 'type.ts') {
      const parts = subPath.split('/');
      const area = parts.length > 1 ? parts[0] : 'shared';
      return path.join(srcRoot, 'regionAPI/sl/pageHooks', area, 'type.ts');
    }
    if (subPath.endsWith('/types.ts') || subPath === 'types.ts') {
      const parts = subPath.split('/');
      const area = parts.length > 1 ? parts[0] : 'shared';
      return path.join(srcRoot, 'regionAPI/sl/pageHooks', area, 'types.ts');
    }
    if (subPath.includes('/utils/')) {
      const parts = subPath.split('/');
      const area = parts[0];
      return path.join(srcRoot, 'regionAPI/sl/pageHooks', area, 'utils', path.basename(featureRel));
    }
    if (subPath.includes('/types/')) {
      const parts = subPath.split('/');
      const area = parts[0];
      return path.join(srcRoot, 'regionAPI/sl/pageHooks', area, 'types', path.basename(featureRel));
    }
  }

  if (norm.startsWith('features/stock/')) {
    if (norm.includes('/hooks/')) {
      const sub = norm.replace('features/stock/', '').split('/hooks/')[0];
      return path.join(srcRoot, 'regionAPI/st/pageHooks', sub.replace(/\//g, '_'), path.basename(featureRel));
    }
    if (norm.endsWith('/types.ts')) {
      const sub = norm.replace('features/stock/', '').replace('/types.ts', '');
      return path.join(srcRoot, 'regionAPI/st/pageHooks', sub.replace(/\//g, '_'), 'types.ts');
    }
  }

  if (norm.startsWith('features/motorcycles/')) {
    if (norm.includes('/hooks/')) {
      return path.join(srcRoot, 'regionAPI/pd/pageHooks/useMotorcycles.ts');
    }
    if (norm.endsWith('/types.ts')) {
      return path.join(srcRoot, 'regionAPI/pd/pd_motorcycles/types.ts');
    }
  }

  if (norm.startsWith('features/ceo/')) {
    if (norm.endsWith('/types.ts')) return path.join(srcRoot, 'regionAPI/ceo/types.ts');
  }

  if (norm.startsWith('features/report-builder/')) {
    if (norm.includes('/hooks/')) {
      return path.join(srcRoot, 'regionAPI/report-builder/pageHooks', path.basename(featureRel));
    }
    if (norm.includes('/store/')) {
      return path.join(srcRoot, 'regionAPI/report-builder/pageHooks/store', path.basename(featureRel));
    }
    if (norm.includes('/types/')) {
      return path.join(srcRoot, 'regionAPI/report-builder/types', path.basename(featureRel));
    }
  }

  if (norm.startsWith('features/premiums/')) {
    if (norm.includes('/hooks/')) {
      const sub = norm.replace('features/premiums/', '').split('/hooks/')[0];
      return path.join(srcRoot, 'regionAPI/pr/pageHooks', sub.replace(/\//g, '_'), path.basename(featureRel));
    }
    if (norm.endsWith('/types.ts')) {
      const sub = norm.replace('features/premiums/', '').replace('/types.ts', '');
      return path.join(srcRoot, 'regionAPI/pr/pageHooks', sub.replace(/\//g, '_'), 'types.ts');
    }
  }

  if (norm.startsWith('features/parameters/')) {
    if (norm.includes('/shared/hooks/')) {
      return path.join(srcRoot, 'regionAPI/hooks', path.basename(featureRel));
    }
    if (norm.endsWith('/hooks.ts') || norm.includes('/hooks/')) {
      const sub = norm.replace('features/parameters/', '').replace(/\/hooks\.ts$/, '').replace(/\/hooks\/.*/, '');
      return path.join(srcRoot, 'regionAPI/parameters/pageHooks', sub.replace(/\//g, '_'), path.basename(featureRel));
    }
    if (norm.endsWith('/types.ts')) {
      const sub = norm.replace('features/parameters/', '').replace('/types.ts', '');
      return path.join(srcRoot, 'regionAPI/parameters/types', sub.replace(/\//g, '_') + '.ts');
    }
    if (norm.includes('/constants/') || norm.endsWith('/constants.ts')) {
      const sub = norm.replace('features/parameters/', '');
      return path.join(srcRoot, 'regionAPI/parameters/constants', sub);
    }
  }

  if (norm.startsWith('features/finance/')) {
    if (norm.includes('account-receivable') && norm.endsWith('/types.ts')) {
      return path.join(srcRoot, 'regionAPI/bk/bk_account_receivable/types.ts');
    }
    if (norm.includes('payment') && norm.endsWith('/type.ts')) {
      return path.join(srcRoot, 'regionAPI/bk/bk_payment/types.ts');
    }
  }

  if (norm.startsWith('features/menu/')) {
    if (norm.endsWith('/types.ts')) {
      return path.join(srcRoot, 'regionAPI/rbac/menu_management/types.ts');
    }
  }

  // fallback removed — all paths must resolve explicitly
  return null;
}

function shouldCollect(filePath) {
  const norm = rel(filePath);
  if (!norm.startsWith('features/')) return false;
  if (norm.includes('/authBypass')) return false;
  if (norm === 'features/auth/types.ts') return false;
  if (norm.endsWith('/hooks/useAuth.tsx')) return false;

  const base = path.basename(filePath);
  if (base === 'types.ts' || base === 'type.ts' || base === 'hooks.ts' || base === 'store.ts') return true;
  if (norm.includes('/hooks/') || norm.includes('/hook/')) return true;
  if (norm.includes('/utils/')) return true;
  if (norm.includes('/types/')) return true;
  if (norm.includes('/store/')) return true;
  if (norm.includes('/constants/') || base === 'constants.ts') return true;
  return false;
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'pages' || ent.name === 'components') continue;
      walk(p, out);
    } else if (/\.(ts|tsx)$/.test(ent.name) && shouldCollect(p)) {
      out.push(p);
    }
  }
  return out;
}

const importReplacements = [
  ["@/features/auth/hooks/useAuth", '@/regionAPI/auth/useAuth'],
  ["@/features/auth/hooks/useAuth'", "@/regionAPI/auth/useAuth'"],
  ['from "../hooks/useAuth"', "from '@/regionAPI/auth/useAuth'"],
  ['from "../../hooks/useAuth"', "from '@/regionAPI/auth/useAuth'"],
  ['from "../../../hooks/useAuth"', "from '@/regionAPI/auth/useAuth'"],
  ['from "../../../../hooks/useAuth"', "from '@/regionAPI/auth/useAuth'"],
  ["@/features/parameters/setup-product/shared/hooks/useSetupCrud", '@/regionAPI/hooks/useSetupCrud'],
  ['setup-product/shared/hooks/useSetupCrud', 'regionAPI/hooks/useSetupCrud'],
  ["from '@/features/auth/hooks/useAuth'", "from '@/regionAPI/auth/useAuth'"],
];

const moves = [];
const deleted = [];

for (const file of walk(featuresRoot)) {
  const featureRel = rel(file);
  const dest = resolveDest(featureRel);

  if (dest === null) {
    if (STOCK_TYPE_SHIMS.has(featureRel)) {
      deleted.push(file);
    }
    continue;
  }

  const content = fs.readFileSync(file, 'utf8');
  if (featureRel.endsWith('/types.ts') && isDeprecatedReexport(content)) {
    deleted.push(file);
    continue;
  }

  moves.push({ from: file, to: dest, featureRel, destRel: rel(dest) });
}

for (const { from, to } of moves) {
  ensureDir(to);
  let content = fs.readFileSync(from, 'utf8');
  content = content.replace(/from ['"]\.\.\/types['"]/g, "from './types'");
  content = content.replace(/from ['"]\.\.\/\.\.\/types['"]/g, "from './types'");
  fs.writeFileSync(to, content);
  fs.unlinkSync(from);
}

for (const file of deleted) {
  if (fs.existsSync(file)) fs.unlinkSync(file);
}

const pathMap = new Map(moves.map((m) => [m.featureRel, m.destRel]));

function walkAllTs(dir, files = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'node_modules') continue;
      walkAllTs(p, files);
    } else if (/\.(ts|tsx|mjs)$/.test(ent.name)) {
      files.push(p);
    }
  }
  return files;
}

let updated = 0;
for (const file of walkAllTs(srcRoot)) {
  let content = fs.readFileSync(file, 'utf8');
  let next = content;

  for (const [fromRel, toRel] of pathMap) {
    const alias = `@/${toRel.replace(/\.tsx?$/, '')}`;
    const patterns = [
      `@/${fromRel.replace(/\.tsx?$/, '')}`,
      fromRel.replace(/\.tsx?$/, ''),
    ];
    for (const pat of patterns) {
      next = next.split(pat).join(alias);
    }
  }

  for (const [a, b] of importReplacements) {
    next = next.split(a).join(b);
  }

  next = next.replace(
    /from ['"]@\/features\/parameters\/setup-product\/shared\/hooks\/useSetupProduct['"]/g,
    "from '@/regionAPI/pd/pageHooks/useSetupProduct'",
  );

  if (next !== content) {
    fs.writeFileSync(file, next);
    updated++;
  }
}

// Update auth index and regionAPI auth hook
const authIndex = path.join(featuresRoot, 'auth/index.ts');
if (fs.existsSync(authIndex)) {
  let c = fs.readFileSync(authIndex, 'utf8');
  c = c.replace(
    "export { useAuth, AuthProvider } from './hooks/useAuth';",
    "export { useAuth, AuthProvider } from '@/regionAPI/auth/useAuth';",
  );
  c = c.replace("export * from './types';", "export type { Account, LoginCredentials, UserModule, AccessibleSession, AuthSession } from '@/regionAPI/auth/types';");
  fs.writeFileSync(authIndex, c);
}

const authHook = path.join(srcRoot, 'regionAPI/auth/hook.ts');
if (fs.existsSync(authHook)) {
  let c = fs.readFileSync(authHook, 'utf8');
  c = c.replace("@/features/auth/hooks/useAuth", '@/regionAPI/auth/useAuth');
  fs.writeFileSync(authHook, c);
}

// Remove empty hook/type dirs under features
function pruneEmptyDirs(dir) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.isDirectory()) pruneEmptyDirs(path.join(dir, ent.name));
  }
  const remaining = fs.readdirSync(dir);
  if (remaining.length === 0 && dir !== featuresRoot) {
    fs.rmdirSync(dir);
  }
}
pruneEmptyDirs(featuresRoot);

console.log(JSON.stringify({ moved: moves.length, deleted: deleted.length, updated }, null, 2));
