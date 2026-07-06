import fs from 'fs';
import path from 'path';

const srcRoot = path.resolve('src');
const featuresRoot = path.join(srcRoot, 'features');

const ENTITY_HOOK_MAP = {
  useCampaign: '@/regionAPI/sl/sl_campaign',
  useCollectionZone: '@/regionAPI/sl/sl_collection_zone',
  useDepositType: '@/regionAPI/sl/sl_deposit_type',
  useDocumentAttachment: '@/regionAPI/sl/sl_document_attachment',
  useExpenseEntry: '@/regionAPI/sl/sl_expense_entry',
  useOtherWork: '@/regionAPI/sl/sl_other_work',
  useRejectionReason: '@/regionAPI/sl/sl_rejection_reason',
  useBookingRefundParameters: '@/regionAPI/sl/sl_booking_refund_parameters',
  useSetupCashierRegister: '@/regionAPI/bk/bk_cashier_register',
  useSetupReturnedCheckReason: '@/regionAPI/bk/bk_returned_check_reason',
  useAuth: '@/regionAPI/auth/useAuth',
  useSetupCrud: '@/regionAPI/hooks/useSetupCrud',
  useSetupProduct: '@/regionAPI/pd/pageHooks/useSetupProduct',
  useMotorcycles: '@/regionAPI/pd/pageHooks/useMotorcycles',
  useMotorcycle: '@/regionAPI/pd/pageHooks/useMotorcycles',
  useMotorcycleCategories: '@/regionAPI/pd/pageHooks/useMotorcycles',
  useOgBranch: '@/regionAPI/og/og_branch',
  useSetupBranch: '@/regionAPI/parameters/pageHooks/setup-organization_branch/useSetupBranch',
  useSetupWarehouse: '@/regionAPI/parameters/pageHooks/setup-organization_warehouse/useSetupWarehouse',
  useNumberSetup: '@/regionAPI/parameters/pageHooks/setup-document_setup-number/useNumberSetup',
  useDocumentGenerator: '@/regionAPI/parameters/pageHooks/setup-document_setup-number/useDocumentGenerator',
};

const INQUIRY_HOOKS = new Set([
  'useInquiry',
  'useStockOnDate',
  'useInquiryInTransit',
  'useInquirySellableStock',
  'useInquiryByReceivingDate',
  'useVehicleStockInquiry',
]);

const REPORT_BUILDER_HOOKS = new Set([
  'useAutoTimeTick',
  'useDocImageLibrary',
  'useReportBuilderPageState',
  'useReportElementActions',
  'useReportOutput',
  'useReportViewData',
  'useReportZoom',
]);

function walkTs(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'node_modules') continue;
      walkTs(p, files);
    } else if (/\.(ts|tsx)$/.test(ent.name)) {
      files.push(p);
    }
  }
  return files;
}

function hookIndex() {
  const map = new Map();
  const regionRoot = path.join(srcRoot, 'regionAPI');
  for (const file of walkTs(regionRoot)) {
    const base = path.basename(file, path.extname(file));
    const rel = path.relative(srcRoot, file).replace(/\\/g, '/');
    const alias = `@/${rel.replace(/\.tsx?$/, '')}`;
    if (!map.has(base)) map.set(base, []);
    map.get(base).push(alias);
  }
  return map;
}

const hookPaths = hookIndex();

function resolveHookPath(importerRel, hookName) {
  if (ENTITY_HOOK_MAP[hookName]) return ENTITY_HOOK_MAP[hookName];

  if (INQUIRY_HOOKS.has(hookName)) {
    return `@/regionAPI/st/pageHooks/inquiry/${hookName}`;
  }

  if (REPORT_BUILDER_HOOKS.has(hookName)) {
    return `@/regionAPI/report-builder/pageHooks/${hookName}`;
  }

  const importer = importerRel.replace(/\\/g, '/');

  if (importer.startsWith('features/sales/')) {
    const area = importer.split('/')[2];
    const candidate = `@/regionAPI/sl/pageHooks/${area}/hooks/${hookName}`;
    if (hookPaths.get(hookName)?.includes(candidate)) return candidate;
    return candidate;
  }

  if (importer.startsWith('features/stock/')) {
    const sub = importer.replace('features/stock/', '').split('/')[0];
    const area = importer.includes('/pd/') ? importer.split('/').slice(2, 4).join('_') : importer.split('/').slice(2, 4).join('_');
    const parts = importer.replace('features/stock/', '').split('/');
    const stockArea = parts.slice(0, 2).join('_');
    const candidate = `@/regionAPI/st/pageHooks/${stockArea}/${hookName}`;
    if (hookPaths.get(hookName)?.some((p) => p.includes(stockArea))) {
      return hookPaths.get(hookName).find((p) => p.includes(stockArea));
    }
    const flat = `@/regionAPI/st/pageHooks/${stockArea}/${hookName}`;
    return flat;
  }

  if (importer.startsWith('features/premiums/')) {
    const sub = importer.replace('features/premiums/', '').split('/')[0];
    return `@/regionAPI/pr/pageHooks/${sub.replace(/\//g, '_')}/${hookName}`;
  }

  if (importer.startsWith('features/parameters/')) {
    const sub = importer
      .replace('features/parameters/', '')
      .replace(/\/pages\/.*$/, '')
      .replace(/\/components\/.*$/, '');
    return `@/regionAPI/parameters/pageHooks/${sub.replace(/\//g, '_')}/${hookName}`;
  }

  const candidates = hookPaths.get(hookName);
  if (candidates?.length === 1) return candidates[0];
  if (candidates?.length > 1) {
    const featureHint = importer.split('/').slice(1, 4).join('_');
    const match = candidates.find((c) => c.includes(featureHint));
    if (match) return match;
    return candidates[0];
  }

  return null;
}

function resolveTypesPath(importerRel) {
  const importer = importerRel.replace(/\\/g, '/');
  if (importer.includes('features/auth/')) return '@/regionAPI/auth/types';

  if (importer.startsWith('features/inquiry/')) {
    const sub = importer.split('/')[2];
    const inquiryMap = {
      'inquiry-by-conditions': '@/regionAPI/st/pageHooks/inquiry/types',
      'inquiry-sellable-stock': '@/regionAPI/st/st_inquiry_sellable_stock/types',
      'inquiry-vehicle-stock': '@/regionAPI/st/st_inquiry_vehicle_stock/types',
      'stock-on-date': '@/regionAPI/st/st_inquiry_stock_on_date/types',
      'inquiry-by-receiving-date': '@/regionAPI/st/st_inquiry_by_receiving_date/types',
      'inquiry-in-transit': '@/regionAPI/st/st_inquiry_in_transit/types',
    };
    if (inquiryMap[sub]) return inquiryMap[sub];
    if (sub === 'inquiry') return '@/regionAPI/st/pageHooks/inquiry/types';
  }

  if (importer.startsWith('features/premiums/')) {
    const sub = importer
      .replace('features/premiums/', '')
      .replace(/\/components\/.*$/, '')
      .replace(/\/pages\/.*$/, '')
      .replace(/\/views\/.*$/, '');
    return `@/regionAPI/pr/pageHooks/${sub.replace(/\//g, '_')}/types`;
  }

  if (importer.startsWith('features/sales/cash-sales/')) {
    return '@/regionAPI/sl/pageHooks/cash-sales/types/cashRequestApproval';
  }

  if (importer.startsWith('features/sales/')) {
    const area = importer.split('/')[2];
    return `@/regionAPI/sl/pageHooks/${area}/types`;
  }

  if (importer.startsWith('features/motorcycles/')) {
    return '@/regionAPI/pd/pd_motorcycles/types';
  }

  if (importer.startsWith('features/ceo/')) {
    return '@/regionAPI/ceo/types';
  }

  if (importer.startsWith('features/report-builder/')) {
    return '@/regionAPI/report-builder/types/schema';
  }

  if (importer.startsWith('features/parameters/')) {
    const sub = importer
      .replace('features/parameters/', '')
      .replace(/\/pages\/.*$/, '')
      .replace(/\/components\/.*$/, '')
      .replace(/\/index\.ts$/, '');
    return `@/regionAPI/parameters/types/${sub.replace(/\//g, '_')}`;
  }

  if (importer.startsWith('features/stock/')) {
    const parts = importer.replace('features/stock/', '').split('/');
    const stockArea = parts.slice(0, 2).join('_');
    return `@/regionAPI/st/pageHooks/${stockArea}/types`;
  }

  if (importer.startsWith('features/menu/')) {
    return '@/regionAPI/rbac/menu_management/types';
  }

  if (importer.startsWith('features/finance/account-receivable')) {
    return '@/regionAPI/bk/bk_account_receivable/types';
  }

  if (importer.startsWith('features/finance/payment')) {
    return '@/regionAPI/bk/bk_payment/types';
  }

  return null;
}

function fixImports(content, importerRel) {
  let next = content;

  next = next.replace(
    /from ['"](@\/features\/auth\/hooks\/useAuth|\.\.\/hooks\/useAuth|\.\.\/\.\.\/hooks\/useAuth|\.\.\/\.\.\/\.\.\/hooks\/useAuth)['"]/g,
    "from '@/regionAPI/auth/useAuth'",
  );

  next = next.replace(
    /from ['"]@\/features\/auth\/types['"]/g,
    "from '@/regionAPI/auth/types'",
  );

  next = next.replace(
    /from ['"]@\/features\/parameters\/setup-product\/shared\/hooks\/useSetupCrud['"]/g,
    "from '@/regionAPI/hooks/useSetupCrud'",
  );

  next = next.replace(
    /from ['"]@\/features\/parameters\/setup-product\/shared\/hooks\/useSetupProduct['"]/g,
    "from '@/regionAPI/pd/pageHooks/useSetupProduct'",
  );

  next = next.replace(
    /from ['"](\.\.?\/)+hooks\/([A-Za-z0-9_]+)['"]/g,
    (match, _dots, hookName) => {
      const resolved = resolveHookPath(importerRel, hookName);
      return resolved ? `from '${resolved}'` : match;
    },
  );

  next = next.replace(
    /from ['"](\.\.?\/)+types['"]/g,
    (match) => {
      const resolved = resolveTypesPath(importerRel);
      return resolved ? `from '${resolved}'` : match;
    },
  );

  next = next.replace(
    /from ['"]\.\.\/types\.components['"]/g,
    "from '@/regionAPI/st/pageHooks/inquiry/types.components'",
  );

  next = next.replace(
    /from ['"]@\/regionAPI\/_migrated\/stock\/utils\/formatDate['"]/g,
    "from '@/regionAPI/st/pageHooks/shared/utils/formatDate'",
  );

  next = next.replace(
    /from ['"]@\/features\/stock\/utils\/formatDate['"]/g,
    "from '@/regionAPI/st/pageHooks/shared/utils/formatDate'",
  );

  next = next.replace(
    /from ['"](\.\.\/)+stock\/utils\/formatDate['"]/g,
    "from '@/regionAPI/st/pageHooks/shared/utils/formatDate'",
  );

  next = next.replace(
    /from ['"]\.\.\/store\/useReportBuilderStore['"]/g,
    "from '@/regionAPI/report-builder/pageHooks/store/useReportBuilderStore'",
  );

  next = next.replace(
    /from ['"]\.\.\/\.\.\/store\/useReportBuilderStore['"]/g,
    "from '@/regionAPI/report-builder/pageHooks/store/useReportBuilderStore'",
  );

  next = next.replace(
    /from ['"]\.\/creditApprovalUtils['"]/g,
    "from '@/regionAPI/sl/pageHooks/sales-installment/utils/creditApprovalUtils'",
  );

  next = next.replace(
    /from ['"]\.\.\/components\/CreditApprovalTabs\/constants['"]/g,
    "from '@/regionAPI/sl/pageHooks/sales-installment/constants/creditApprovalTabs'",
  );

  next = next.replace(
    /from ['"]\.\.\/\.\.\/type['"]/g,
    "from '@/regionAPI/sl/pageHooks/sales-installment/type'",
  );

  next = next.replace(
    /from ['"]\.\.\/type['"]/g,
    (match, offset, str) => {
      const importer = importerRel.replace(/\\/g, '/');
      if (importer.includes('sales-installment') || importer.includes('regionAPI/sl/pageHooks/sales-installment')) {
        return "from '@/regionAPI/sl/pageHooks/sales-installment/type'";
      }
      if (importer.includes('sales/customer') || importer.includes('pageHooks/customer')) {
        return "from '@/regionAPI/sl/pageHooks/customer/type'";
      }
      if (importer.includes('sales-agent')) {
        return "from '@/regionAPI/sl/pageHooks/sales-agent/type'";
      }
      if (importer.includes('sales-finance')) {
        return "from '@/regionAPI/sl/pageHooks/sales-finance/type'";
      }
      if (importer.includes('finance/payment')) {
        return "from '@/regionAPI/bk/bk_payment'";
      }
      return match;
    },
  );

  next = next.replace(
    /from ['"](\.\.\/)+regionAPI\/hooks\/useSetupCrud['"]/g,
    "from '@/regionAPI/hooks/useSetupCrud'",
  );

  next = next.replace(
    /from ['"]\.\.\/hooks['"]/g,
    (match) => {
      const importer = importerRel.replace(/\\/g, '/');
      if (!importer.startsWith('features/parameters/')) return match;
      const sub = importer
        .replace('features/parameters/', '')
        .replace(/\/pages\/.*$/, '')
        .replace(/\/components\/.*$/, '');
      return `from '@/regionAPI/parameters/pageHooks/${sub.replace(/\//g, '_')}/hooks'`;
    },
  );

  next = next.replace(
    /from ['"]\.\.\/constants(?:\/([^'"]+))?['"]/g,
    (match, subPath) => {
      const importer = importerRel.replace(/\\/g, '/');
      if (importer.startsWith('features/parameters/')) {
        const sub = importer
          .replace('features/parameters/', '')
          .replace(/\/pages\/.*$/, '')
          .replace(/\/components\/.*$/, '');
        if (subPath) {
          return `from '@/regionAPI/parameters/constants/${sub}/${subPath}'`;
        }
        return `from '@/regionAPI/parameters/constants/${sub}/constants'`;
      }
      if (importer.startsWith('features/inquiry/')) {
        const sub = importer.replace('features/inquiry/', '').split('/')[0];
        return `from '@/regionAPI/st/pageHooks/inquiry/${sub}/constants'`;
      }
      return match;
    },
  );

  next = next.replace(
    /from ['"]\.\.\/utils\/([^'"]+)['"]/g,
    (match, utilPath) => {
      const importer = importerRel.replace(/\\/g, '/');
      if (importer.startsWith('features/parameters/')) {
        const sub = importer
          .replace('features/parameters/', '')
          .replace(/\/pages\/.*$/, '')
          .replace(/\/components\/.*$/, '');
        return `from '@/regionAPI/parameters/pageHooks/${sub.replace(/\//g, '_')}/utils/${utilPath}'`;
      }
      if (importer.startsWith('features/inquiry/')) {
        const sub = importer.replace('features/inquiry/', '').split('/')[0];
        return `from '@/regionAPI/st/pageHooks/inquiry/${sub}/utils/${utilPath}'`;
      }
      return match;
    },
  );

  next = next.replace(
    /from ['"]\.\.\/types\/schema['"]/g,
    "from '@/regionAPI/report-builder/types/schema'",
  );

  next = next.replace(
    /from ['"]\.\.\/\.\.\/types\/schema['"]/g,
    "from '@/regionAPI/report-builder/types/schema'",
  );

  return next;
}

function cleanFeatureIndex(content) {
  let next = content;
  const dropPatterns = [
    /^export\s+\{[^}]*\}\s+from\s+['"]\.\/hooks\/[^'"]+['"];?\s*$/gm,
    /^export\s+\*\s+from\s+['"]\.\/hooks[^'"]*['"];?\s*$/gm,
    /^export\s+\*\s+from\s+['"]\.\/types['"];?\s*$/gm,
    /^export\s+type\s+[^;]+from\s+['"]\.\/types['"];?\s*$/gm,
    /^export\s+type\s+[^;]+from\s+['"]\.\.\/types['"];?\s*$/gm,
    /^export\s+\*\s+from\s+['"]\.\/utils[^'"]*['"];?\s*$/gm,
    /^export\s+\{[^}]*useSetupCrud[^}]*\}\s+from\s+['"][^'"]+['"];?\s*$/gm,
    /^export\s+\{[^}]*useSetupProduct[^}]*\}\s+from\s+['"][^'"]+['"];?\s*$/gm,
  ];
  for (const pat of dropPatterns) {
    next = next.replace(pat, '');
  }
  next = next.replace(/\n{3,}/g, '\n\n');
  return next.trimEnd() + '\n';
}

let updated = 0;
for (const file of walkTs(srcRoot)) {
  const rel = path.relative(srcRoot, file).replace(/\\/g, '/');
  let content = fs.readFileSync(file, 'utf8');
  let next = fixImports(content, rel);

  if (rel.startsWith('features/') && rel.endsWith('/index.ts')) {
    next = cleanFeatureIndex(next);
  }

  if (next !== content) {
    fs.writeFileSync(file, next);
    updated++;
  }
}

// Move remaining forbidden files
const remainingMoves = [
  {
    from: 'features/sales/sales-installment/components/CreditApprovalTabs/types.ts',
    to: 'regionAPI/sl/pageHooks/sales-installment/types/creditApprovalTabs.ts',
  },
  {
    from: 'features/sales/sales-installment/components/CreditApprovalTabs/constants.ts',
    to: 'regionAPI/sl/pageHooks/sales-installment/constants/creditApprovalTabs.ts',
  },
  {
    from: 'features/premiums/product/receive/components/constants.ts',
    to: 'regionAPI/pr/pageHooks/product_receive/constants.ts',
  },
  {
    from: 'features/premiums/product/return/return-exchange/components/constants.ts',
    to: 'regionAPI/pr/pageHooks/product_return_return-exchange/constants.ts',
  },
  {
    from: 'features/report-builder/store/useReportBuilderStore.ts',
    to: 'regionAPI/report-builder/pageHooks/store/useReportBuilderStore.ts',
  },
];

for (const { from, to } of remainingMoves) {
  const fromPath = path.join(srcRoot, from);
  const toPath = path.join(srcRoot, to);
  if (!fs.existsSync(fromPath)) continue;
  fs.mkdirSync(path.dirname(toPath), { recursive: true });
  let c = fs.readFileSync(fromPath, 'utf8');
  c = c.replace("from '../types/schema'", "from '@/regionAPI/report-builder/types/schema'");
  c = c.replace("from './types'", "from '@/regionAPI/report-builder/types/schema'");
  fs.writeFileSync(toPath, c);
  fs.unlinkSync(fromPath);
}

// Fix awkward stock hook paths
const stockFixes = [
  {
    from: 'regionAPI/st/pageHooks/hooks_useVehicleMaster.ts/useVehicleMaster.ts',
    to: 'regionAPI/st/pageHooks/shared/useVehicleMaster.ts',
  },
  {
    from: 'regionAPI/st/pageHooks/hooks_usePagination.ts/usePagination.ts',
    to: 'regionAPI/st/pageHooks/shared/usePagination.ts',
  },
];

for (const { from, to } of stockFixes) {
  const fromPath = path.join(srcRoot, from);
  const toPath = path.join(srcRoot, to);
  if (!fs.existsSync(fromPath)) continue;
  fs.mkdirSync(path.dirname(toPath), { recursive: true });
  fs.writeFileSync(toPath, fs.readFileSync(fromPath, 'utf8'));
  fs.unlinkSync(fromPath);
  try {
    fs.rmdirSync(path.dirname(fromPath));
  } catch {
    /* ignore */
  }
}

// Delete auth shim files
for (const f of ['features/auth/types.ts', 'features/auth/hooks/useAuth.tsx']) {
  const p = path.join(srcRoot, f);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}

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

console.log(JSON.stringify({ updatedImports: updated }, null, 2));
