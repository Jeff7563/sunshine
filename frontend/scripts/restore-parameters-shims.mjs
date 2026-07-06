/**
 * Restore regionAPI/parameters shims: services, utils, local types re-exports.
 * Run: node frontend/scripts/restore-parameters-shims.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcRoot = path.join(__dirname, '../src');
const pageHooksRoot = path.join(srcRoot, 'regionAPI/parameters/pageHooks');
const featuresParams = path.join(srcRoot, 'features/parameters');

const SERVICE_MAP = [
  ['setup-sell/setup-campaigns/services/campaignApi.ts', 'setup-sell_setup-campaigns/services/campaignApi.ts'],
  ['setup-sell/setup-collection-zones/services/collectionZoneApi.ts', 'setup-sell_setup-collection-zones/services/collectionZoneApi.ts'],
  ['setup-sell/setup-deposit-types/services/depositTypeApi.ts', 'setup-sell_setup-deposit-types/services/depositTypeApi.ts'],
  ['setup-sell/setup-document-attachments/services/documentAttachmentApi.ts', 'setup-sell_setup-document-attachments/services/documentAttachmentApi.ts'],
  ['setup-sell/setup-expense-entries/services/expenseEntryApi.ts', 'setup-sell_setup-expense-entries/services/expenseEntryApi.ts'],
  ['setup-sell/setup-nationality/services/nationalityApi.ts', 'setup-sell_setup-nationality/services/nationalityApi.ts'],
  ['setup-sell/setup-other-work/services/otherWorkApi.ts', 'setup-sell_setup-other-work/services/otherWorkApi.ts'],
  ['setup-sell/booking-refund-parameters/services/bookingRefundParametersApi.ts', 'setup-sell_booking-refund-parameters/services/bookingRefundParametersApi.ts'],
  ['setup-scoring/setup-activity/services/activityApi.ts', 'setup-scoring_setup-activity/services/activityApi.ts'],
  ['setup-rejection-reasons/services/rejectionReasonApi.ts', 'setup-rejection-reasons/services/rejectionReasonApi.ts'],
  ['setup-finance/finance-cashier/services/cashierRegisterApi.ts', 'setup-finance_finance-cashier/services/cashierRegisterApi.ts'],
  ['setup-finance/finance-returned-check-reason/services/returnedCheckReasonApi.ts', 'setup-finance_finance-returned-check-reason/services/returnedCheckReasonApi.ts'],
];

const UTILS_MAP = [
  ['setup-document/setup-number/utils/numberFormat.ts', 'setup-document_setup-number/utils/numberFormat.ts'],
  ['setup-document/setup-number/utils/validation.ts', 'setup-document_setup-number/utils/validation.ts'],
  ['setup-company/insurance-types/utils/insuranceDuration.ts', 'setup-company_insurance-types/utils/insuranceDuration.ts'],
  ['setup-company/insurance-types/utils/insuranceFormUtils.ts', 'setup-company_insurance-types/utils/insuranceFormUtils.ts'],
  ['setup-product/product-price/utils/excelTemplates.ts', 'setup-product_product-price/utils/excelTemplates.ts'],
  ['setup-finance/interest-rates/utils/rateFormUtils.ts', 'setup-finance_interest-rates/utils/rateFormUtils.ts'],
];

const TYPES_REEXPORT = {
  'setup-sell_setup-campaigns': 'setup-sell_setup-campaigns',
  'setup-sell_setup-collection-zones': 'setup-sell_setup-collection-zones',
  'setup-sell_setup-deposit-types': 'setup-sell_setup-deposit-types',
  'setup-sell_setup-document-attachments': 'setup-sell_setup-document-attachments',
  'setup-sell_setup-expense-entries': 'setup-sell_setup-expense-entries',
  'setup-sell_setup-nationality': 'setup-sell_setup-nationality',
  'setup-sell_setup-other-work': 'setup-sell_setup-other-work',
  'setup-sell_booking-refund-parameters': 'setup-sell_booking-refund-parameters',
  'setup-scoring_setup-activity': 'setup-scoring_setup-activity',
  'setup-rejection-reasons': 'setup-rejection-reasons',
  'setup-finance_finance-cashier': 'setup-finance_finance-cashier',
  'setup-finance_finance-returned-check-reason': 'setup-finance_finance-returned-check-reason',
  'setup-gift_accessory-type': 'setup-gift_accessory-type',
  'setup-gift_freebie-group': 'setup-gift_freebie-group',
  'setup-gift_freebie-type': 'setup-gift_freebie-type',
  'setup-gift_part-group': 'setup-gift_part-group',
  'setup-company_company-prefix': 'setup-company_company-prefix',
  'setup-product_pd_product_type_vehicle': 'setup-product_pd_product_type_vehicle',
  'setup-document_setup-number': 'setup-document_setup-number',
};

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function copyAndFixImports(fromRel, toRel) {
  const from = path.join(featuresParams, fromRel);
  const to = path.join(pageHooksRoot, toRel);
  if (!fs.existsSync(from)) {
    console.warn('SKIP missing:', fromRel);
    return;
  }
  let content = fs.readFileSync(from, 'utf8');
  content = content.replace(/from ['"]\.\.\/types['"]/g, "from '@/regionAPI/parameters/types/");
  content = content.replace(/from ['"]\.\/types['"]/g, "from '@/regionAPI/parameters/types/");
  content = content.replace(
    /from ['"]\.\.\/constants\/numberSetup\.constants['"]/g,
    "from '@/regionAPI/parameters/constants/setup-document/setup-number/constants/numberSetup.constants'",
  );
  content = content.replace(
    /from ['"]\.\.\/\.\.\/constants\/numberSetup\.constants['"]/g,
    "from '@/regionAPI/parameters/constants/setup-document/setup-number/constants/numberSetup.constants'",
  );
  // Fix types path for services - infer from folder
  const hookFolder = toRel.split('/')[0];
  const typesFile = TYPES_REEXPORT[hookFolder];
  if (typesFile) {
    content = content.replace(
      /from ['"]@\/regionAPI\/parameters\/types\/['"]/g,
      `from '@/regionAPI/parameters/types/${typesFile}'`,
    );
    if (content.includes("from '@/regionAPI/parameters/types/") && !content.includes(`types/${typesFile}`)) {
      content = content.replace(
        /from ['"]\.\.\/types['"]/g,
        `from '@/regionAPI/parameters/types/${typesFile}'`,
      );
    }
  }
  ensureDir(to);
  fs.writeFileSync(to, content);
  console.log('COPIED:', toRel);
}

// Copy services and utils
for (const [from, to] of SERVICE_MAP) copyAndFixImports(from, to);
for (const [from, to] of UTILS_MAP) copyAndFixImports(from, to);

// Create types.ts re-exports in pageHook folders
for (const [folder, typesFile] of Object.entries(TYPES_REEXPORT)) {
  const typesPath = path.join(pageHooksRoot, folder, 'types.ts');
  if (folder === 'setup-document_setup-number') {
    fs.writeFileSync(typesPath, `export * from '@/regionAPI/parameters/types/${typesFile}';\n`);
  } else {
    fs.writeFileSync(typesPath, `export type * from '@/regionAPI/parameters/types/${typesFile}';\n`);
  }
  console.log('TYPES SHIM:', folder);
}

// Branch-specific types
const branchTypes = `export interface BranchItem {
  id: number;
  branch_code: string;
  branch_name: string;
  is_active: boolean;
  og_branch_id?: number;
  og_branch_code?: string;
  og_branch_name?: string;
}

export interface BranchFormData {
  branch_code?: string;
  branch_name?: string;
  is_active?: boolean;
}
`;
fs.writeFileSync(path.join(pageHooksRoot, 'setup-organization_branch/types.ts'), branchTypes);

// Fix numberSetup.constants types import
const constantsPath = path.join(
  srcRoot,
  'regionAPI/parameters/constants/setup-document/setup-number/constants/numberSetup.constants.ts',
);
if (fs.existsSync(constantsPath)) {
  let c = fs.readFileSync(constantsPath, 'utf8');
  c = c.replace(
    /from ['"]\.\/types['"]/,
    "from '@/regionAPI/parameters/types/setup-document_setup-number'",
  );
  fs.writeFileSync(constantsPath, c);
}

// Fix utils imports in copied files
for (const [, to] of UTILS_MAP) {
  const filePath = path.join(pageHooksRoot, to);
  if (!fs.existsSync(filePath)) continue;
  let c = fs.readFileSync(filePath, 'utf8');
  c = c.replace(/from ['"]\.\.\/types['"]/g, "from '@/regionAPI/parameters/types/setup-document_setup-number'");
  c = c.replace(
    /from ['"]\.\.\/constants\/numberSetup\.constants['"]/g,
    "from '@/regionAPI/parameters/constants/setup-document/setup-number/constants/numberSetup.constants'",
  );
  fs.writeFileSync(filePath, c);
}

// Fix service imports in hooks - replace ../services with ./services
for (const dir of fs.readdirSync(pageHooksRoot, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  const hookDir = path.join(pageHooksRoot, dir.name);
  for (const file of fs.readdirSync(hookDir)) {
    if (!file.endsWith('.ts')) continue;
    const fp = path.join(hookDir, file);
    let c = fs.readFileSync(fp, 'utf8');
    if (c.includes('../services/')) {
      c = c.replace(/\.\.\/services\//g, './services/');
      fs.writeFileSync(fp, c);
    }
    if (c.includes('../constants/numberSetup')) {
      c = c.replace(
        /from ['"]\.\.\/constants\/numberSetup\.constants['"]/,
        "from '@/regionAPI/parameters/constants/setup-document/setup-number/constants/numberSetup.constants'",
      );
      fs.writeFileSync(fp, c);
    }
    if (c.includes('../utils/')) {
      c = c.replace(/\.\.\/utils\//g, './utils/');
      fs.writeFileSync(fp, c);
    }
  }
}

console.log('Done restoring parameters shims.');
