import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '../src');
const regionAPI = path.join(root, 'regionAPI');
const paramsTypesDir = path.join(regionAPI, 'parameters', 'types');

const IMPORT_MAP = {
  'setup-company_company-prefix': '@/regionAPI/og/og_prefixes_company/types',
  'setup-company_customer-grades': '@/regionAPI/ctm/ctm_grade/types',
  'setup-company_creditor-profiles': '@/regionAPI/og/og_creditor_profile/types',
  'setup-company_customer-groups': '@/regionAPI/ctm/ctm_group/uiTypes',
  'setup-company_name-prefixes': '@/regionAPI/ctm/ctm_prefix/uiTypes',
  'setup-document_setup-number': '@/regionAPI/doc/doc_number_setup/types',
  'setup-finance_finance-bank': '@/regionAPI/bk/bk_bank_company/types',
  'setup-finance_finance-cashier': '@/regionAPI/bk/bk_cashier_register/uiTypes',
  'setup-finance_finance-payment': '@/regionAPI/bk/bk_payment_item_setup/types',
  'setup-finance_finance-returned-check-reason': '@/regionAPI/bk/bk_returned_check_reason/api',
  'setup-finance_finance-types': '@/regionAPI/bk/bk_payment_type_setup/types',
  'setup-gift_accessory-type': '@/regionAPI/pr/pr_gift_accessory_type/types',
  'setup-gift_branch-product-master': '@/regionAPI/pr/pr_branch_product_master/types',
  'setup-gift_freebie-group': '@/regionAPI/pr/pr_gift_freebie_group/types',
  'setup-gift_freebie-type': '@/regionAPI/pr/pr_gift_freebie_type/types',
  'setup-gift_gift-stock': '@/regionAPI/pr/pr_gift_stock/types',
  'setup-gift_part-group': '@/regionAPI/pr/pr_gift_part_group/types',
  'setup-gift_product-master-list': '@/regionAPI/pr/pr_product_master_list/types',
  'setup-gift_return-type': '@/regionAPI/pr/pr_return_type/types',
  'setup-gift_vehicle-gift-setup': '@/regionAPI/pr/pr_vehicle_gift_setup/types',
  'setup-all-status_backorder-premium-status': '@/regionAPI/pr/pr_backorder_premium_status/types',
  'setup-all-status_document-status': '@/regionAPI/doc/doc_document_status_setup/types',
  'setup-all-status_master-promotion-status': '@/regionAPI/pr/pr_master_promotion_status/types',
  'setup-all-status_new-sales-status': '@/regionAPI/sl/sl_new_sales_status/types',
  'setup-all-status_product-status': '@/regionAPI/pd/pd_product_status/uiTypes',
  'setup-all-status_transfe-status': '@/regionAPI/st/st_transfer_status_setup/types',
  'setup-product_pd_product_type_vehicle': '@/regionAPI/pd/pd_product_type_vehicle/types',
  'setup-product_product-model': '@/regionAPI/pd/pd_product_model/uiTypes',
  'setup-product_product-standard-price': '@/regionAPI/pd/pd_product_price/uiTypes',
  'setup-product_product-vehicle-source': '@/regionAPI/pd/pd_product_vehicle_source/uiTypes',
  'setup-rejection-reasons': '@/regionAPI/sl/sl_rejection_reason/api',
  'setup-scoring_setup-activity': '@/regionAPI/sl/sl_activity/types',
  'setup-sell_booking-refund-parameters': '@/regionAPI/sl/sl_booking_refund_parameters/api',
  'setup-sell_customer-profile': '@/regionAPI/ctm/ctm_customers/uiTypes',
  'setup-sell_setup-campaigns': '@/regionAPI/sl/sl_campaign/types',
  'setup-sell_setup-collection-zones': '@/regionAPI/sl/sl_collection_zone/types',
  'setup-sell_setup-commission': '@/regionAPI/sl/sl_commission/uiTypes',
  'setup-sell_setup-deposit-types': '@/regionAPI/sl/sl_deposit_type/types',
  'setup-sell_setup-document-attachments': '@/regionAPI/sl/sl_document_attachment/types',
  'setup-sell_setup-down-payment': '@/regionAPI/sl/sl_down_payment/uiTypes',
  'setup-sell_setup-expense-entries': '@/regionAPI/sl/sl_expense_entry/uiTypes',
  'setup-sell_setup-nationality': '@/regionAPI/ctm/ctm_nationality/uiTypes',
  'setup-sell_setup-other-work': '@/regionAPI/sl/sl_other_work/uiTypes',
  'setup-sell_setup-sales-types': '@/regionAPI/sl/sl_types_sell/uiTypes',
  'setup-system_setup-damaged-part': '@/regionAPI/st/st_damaged_part_setup/types',
  'setup-system_setup-unit': '@/regionAPI/pd/pd_product_unit_item/uiTypes',
  'setup-web': '@/regionAPI/wbst/web_setting/uiTypes',
};

const MOVE_FILES = [
  'setup-company_creditor-profiles',
  'setup-company_customer-groups',
  'setup-company_name-prefixes',
  'setup-finance_finance-cashier',
  'setup-finance_finance-payment',
  'setup-finance_finance-types',
  'setup-all-status_backorder-premium-status',
  'setup-all-status_document-status',
  'setup-all-status_master-promotion-status',
  'setup-all-status_new-sales-status',
  'setup-all-status_product-status',
  'setup-all-status_transfe-status',
  'setup-product_product-model',
  'setup-product_product-standard-price',
  'setup-product_product-vehicle-source',
  'setup-gift_branch-product-master',
  'setup-gift_gift-stock',
  'setup-gift_product-master-list',
  'setup-gift_return-type',
  'setup-gift_vehicle-gift-setup',
  'setup-sell_setup-commission',
  'setup-sell_setup-down-payment',
  'setup-sell_setup-expense-entries',
  'setup-sell_setup-other-work',
  'setup-sell_setup-sales-types',
  'setup-sell_customer-profile',
  'setup-sell_setup-nationality',
  'setup-system_setup-damaged-part',
  'setup-system_setup-unit',
  'setup-web',
];

const MOVE_TARGETS = {
  'setup-company_creditor-profiles': 'og/og_creditor_profile/types.ts',
  'setup-company_customer-groups': 'ctm/ctm_group/uiTypes.ts',
  'setup-company_name-prefixes': 'ctm/ctm_prefix/uiTypes.ts',
  'setup-finance_finance-cashier': 'bk/bk_cashier_register/uiTypes.ts',
  'setup-finance_finance-payment': 'bk/bk_payment_item_setup/types.ts',
  'setup-finance_finance-types': 'bk/bk_payment_type_setup/types.ts',
  'setup-all-status_backorder-premium-status': 'pr/pr_backorder_premium_status/types.ts',
  'setup-all-status_document-status': 'doc/doc_document_status_setup/types.ts',
  'setup-all-status_master-promotion-status': 'pr/pr_master_promotion_status/types.ts',
  'setup-all-status_new-sales-status': 'sl/sl_new_sales_status/types.ts',
  'setup-all-status_product-status': 'pd/pd_product_status/uiTypes.ts',
  'setup-all-status_transfe-status': 'st/st_transfer_status_setup/types.ts',
  'setup-product_product-model': 'pd/pd_product_model/uiTypes.ts',
  'setup-product_product-standard-price': 'pd/pd_product_price/uiTypes.ts',
  'setup-product_product-vehicle-source': 'pd/pd_product_vehicle_source/uiTypes.ts',
  'setup-gift_branch-product-master': 'pr/pr_branch_product_master/types.ts',
  'setup-gift_gift-stock': 'pr/pr_gift_stock/types.ts',
  'setup-gift_product-master-list': 'pr/pr_product_master_list/types.ts',
  'setup-gift_return-type': 'pr/pr_return_type/types.ts',
  'setup-gift_vehicle-gift-setup': 'pr/pr_vehicle_gift_setup/types.ts',
  'setup-sell_setup-commission': 'sl/sl_commission/uiTypes.ts',
  'setup-sell_setup-down-payment': 'sl/sl_down_payment/uiTypes.ts',
  'setup-sell_setup-expense-entries': 'sl/sl_expense_entry/uiTypes.ts',
  'setup-sell_setup-other-work': 'sl/sl_other_work/uiTypes.ts',
  'setup-sell_setup-sales-types': 'sl/sl_types_sell/uiTypes.ts',
  'setup-sell_customer-profile': 'ctm/ctm_customers/uiTypes.ts',
  'setup-sell_setup-nationality': 'ctm/ctm_nationality/uiTypes.ts',
  'setup-system_setup-damaged-part': 'st/st_damaged_part_setup/types.ts',
  'setup-system_setup-unit': 'pd/pd_product_unit_item/uiTypes.ts',
  'setup-web': 'wbst/web_setting/uiTypes.ts',
};

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

for (const key of MOVE_FILES) {
  const src = path.join(paramsTypesDir, `${key}.ts`);
  const rel = MOVE_TARGETS[key];
  if (!rel || !fs.existsSync(src)) continue;
  let content = fs.readFileSync(src, 'utf8');

  if (key === 'setup-all-status_product-status') {
    const mapperBlock = content.match(
      /\/\/ Mapping helpers[\s\S]*export const toApiPayload[\s\S]*?\};\s*$/,
    )?.[0];
    if (mapperBlock) {
      const mapper = `import type { PdProductStatusRecord, PdProductStatusUpsertPayload } from './types';\nimport type { StatusFormData, StatusItem } from './uiTypes';\n\n${mapperBlock.replace('// Mapping helpers: API Record <-> UI Item\n', '')}`;
      ensureDir(path.join(regionAPI, 'pd/pd_product_status/mapper.ts'));
      fs.writeFileSync(path.join(regionAPI, 'pd/pd_product_status/mapper.ts'), mapper);
      content = content
        .replace(/\/\/ Import centralized[\s\S]*?from "@\/regionAPI\/pd";\n\n/, '')
        .replace(/\/\/ Re-export centralized[\s\S]*?PdProductStatusUpsertPayload \};\n\n/, '')
        .replace(/\/\/ Mapping helpers[\s\S]*export const toApiPayload[\s\S]*?\};\s*$/, '');
    }
  }

  if (key === 'setup-sell_customer-profile') {
    content = content.replace(
      "from '@/regionAPI/ctm/ctm_customers'",
      "from './types'",
    );
  }

  const dest = path.join(regionAPI, rel);
  ensureDir(dest);
  fs.writeFileSync(dest, content.trim() + '\n');
  console.log(`Moved ${key}`);
}

// Type aliases on entity modules
const aliasPatches = [
  {
    file: 'bk/bk_bank_company/types.ts',
    check: 'BankItem',
    append: '\nexport type BankItem = BkBankCompanyRecord;\nexport type BankFormData = BkBankCompanyUpsertPayload;\n',
  },
  {
    file: 'ctm/ctm_grade/types.ts',
    check: 'CustomerGrade',
    append: '\nexport type CustomerGrade = CtmGradeRecord;\nexport type CustomerGradeFormData = CtmGradeUpsertPayload;\n',
  },
  {
    file: 'sl/sl_campaign/types.ts',
    check: 'CampaignFormData',
    append: '\nexport type CampaignFormData = SlCampaignFormData;\nexport type CampaignItem = SlCampaignRecord;\nexport type CampaignResult = SlCampaignRecord;\n',
  },
  {
    file: 'sl/sl_collection_zone/types.ts',
    check: 'CollectionZoneFormData',
    append: '\nexport type CollectionZoneFormData = SlCollectionZoneFormData;\nexport type CollectionZoneItem = SlCollectionZoneRecord;\nexport type CollectionZoneResult = SlCollectionZoneRecord;\n',
  },
  {
    file: 'sl/sl_deposit_type/types.ts',
    check: 'DepositTypeFormData',
    append: '\nexport type DepositTypeFormData = SlDepositTypeFormData;\nexport type DepositTypeItem = SlDepositTypeRecord;\nexport type DepositTypeResult = SlDepositTypeRecord;\n',
  },
  {
    file: 'sl/sl_document_attachment/types.ts',
    check: 'DocumentAttachmentFormData',
    append: '\nexport type DocumentAttachmentFormData = SlDocumentAttachmentFormData;\nexport type DocumentAttachmentItem = SlDocumentAttachmentRecord;\nexport type DocumentAttachmentResult = SlDocumentAttachmentRecord;\n',
  },
  {
    file: 'sl/sl_rejection_reason/api.ts',
    check: 'RejectionReasonFormData',
    append: '\nexport type RejectionReasonFormData = SlRejectionReasonFormData;\nexport type RejectionReasonItem = SlRejectionReasonRecord;\nexport type RejectionReasonResult = SlRejectionReasonRecord;\n',
  },
  {
    file: 'sl/sl_activity/types.ts',
    check: 'ActivityFormData',
    append: '\nexport type ActivityFormData = SlActivityUpsertPayload;\nexport type ActivityItem = SlActivityRecord;\nexport type ActivityResult = SlActivityRecord;\n',
  },
];

for (const { file, check, append } of aliasPatches) {
  const p = path.join(regionAPI, file);
  if (!fs.existsSync(p)) continue;
  const text = fs.readFileSync(p, 'utf8');
  if (!text.includes(check)) {
    fs.writeFileSync(p, text.trim() + append);
  }
}

// Read sl collection zone etc types to verify Sl prefix names
let updated = 0;
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue;
      walk(full);
      continue;
    }
    if (!/\.(ts|tsx)$/.test(entry.name)) continue;
    let content = fs.readFileSync(full, 'utf8');
    const original = content;
    for (const [key, newPath] of Object.entries(IMPORT_MAP)) {
      content = content.replaceAll(`@/regionAPI/parameters/types/${key}`, newPath);
    }
    if (content !== original) {
      fs.writeFileSync(full, content);
      updated++;
    }
  }
}
walk(root);

// Fix StatusSetup mapper import
const statusSetup = path.join(root, 'features/parameters/setup-all-status/product-status/pages/StatusSetup.tsx');
if (fs.existsSync(statusSetup)) {
  let s = fs.readFileSync(statusSetup, 'utf8');
  if (s.includes('toApiPayload') && !s.includes('pd_product_status/mapper')) {
    s = s.replace(
      /import \{ toApiPayload, toStatusItem \} from '[^']+';/,
      "import { toApiPayload, toStatusItem } from '@/regionAPI/pd/pd_product_status/mapper';",
    );
    fs.writeFileSync(statusSetup, s);
  }
}

// Export uiTypes/mapper from index files
const indexPatches = [
  ['pd/pd_product_status/index.ts', "export * from './uiTypes';\nexport * from './mapper';\n"],
  ['wbst/web_setting/index.ts', "export * from './uiTypes';\n"],
  ['ctm/ctm_customers/index.ts', "export * from './uiTypes';\n"],
];

for (const [rel, line] of indexPatches) {
  const p = path.join(regionAPI, rel);
  if (fs.existsSync(p)) {
    let t = fs.readFileSync(p, 'utf8');
    if (!t.includes(line.trim())) fs.appendFileSync(p, line);
  } else if (rel.includes('wbst')) {
    ensureDir(p);
    fs.writeFileSync(p, line);
  }
}

console.log(`Import updates: ${updated} files`);
