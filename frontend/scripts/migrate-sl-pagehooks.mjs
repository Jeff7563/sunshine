import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('src');
const pageHooksDir = path.join(ROOT, 'regionAPI/sl/pageHooks');
const slDir = path.join(ROOT, 'regionAPI/sl');

/** pageHooks folder name → sl_* entity folder */
const MODULE_MAP = {
  'cash-sales': 'sl_cash_sales',
  'checker-site-visit': 'sl_checker_site_visit',
  customer: 'sl_sales_customer',
  'finance-sales': 'sl_finance_sales',
  'sales-agent': 'sl_sales_agent',
  'sales-booking-approval': 'sl_sales_booking_approval',
  'sales-booking-refund': 'sl_sales_booking_refund',
  'sales-booking-refund-approval': 'sl_sales_booking_refund_approval',
  'sales-dashboard': 'sl_sales_dashboard',
  'sales-deposit-receipt': 'sl_sales_deposit_receipt',
  'sales-finance': 'sl_sales_finance',
  'sales-incomecontract': 'sl_sales_income_contract',
  'sales-installment': 'sl_sales_installment',
  'sales-order': 'sl_sales_order',
  'sales-tools': 'sl_sales_tools',
  'sales-transaction': 'sl_sales_transaction',
  'sales-valuation': 'sl_sales_valuation',
  shared: 'sl_sales_shared',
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

// Step 1: Copy pageHooks modules to sl_* folders
for (const [from, to] of Object.entries(MODULE_MAP)) {
  const src = path.join(pageHooksDir, from);
  const dest = path.join(slDir, to);
  if (!fs.existsSync(src)) {
    console.warn(`Skip missing: ${from}`);
    continue;
  }
  if (fs.existsSync(dest)) {
    console.warn(`Already exists, merging skipped: ${to}`);
    continue;
  }
  fs.cpSync(src, dest, { recursive: true });
  console.log(`Copied ${from} → ${to}`);
}

// Step 2: Build replacement pairs (longest first)
const replacements = [];
for (const [from, to] of Object.entries(MODULE_MAP)) {
  replacements.push([
    `@/regionAPI/sl/pageHooks/${from}`,
    `@/regionAPI/sl/${to}`,
  ]);
}

// Relative cross-module imports inside former pageHooks
for (const [from, to] of Object.entries(MODULE_MAP)) {
  replacements.push([
    new RegExp(`from ['"]\\.\\./\\.\\./${from.replace(/-/g, '\\-')}/`, 'g'),
    `from '@/regionAPI/sl/${to}/`,
  ]);
  replacements.push([
    new RegExp(`from ['"]\\.\\./${from.replace(/-/g, '\\-')}/`, 'g'),
    `from '@/regionAPI/sl/${to}/`,
  ]);
}
replacements.push([
  /from ['"]\.\.\/shared\//g,
  "from '@/regionAPI/sl/sl_sales_shared/",
]);

// Sort string replacements by length descending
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

// Step 3: Create index.ts for each new entity
const indexTemplates = {
  sl_cash_sales: `export * from './hooks/useCashSalesForm';\nexport * from './types/cashRequestApproval';\n`,
  sl_checker_site_visit: `export * from './hooks';\nexport * from './types';\nexport * from './store';\nexport * from './constants/statusConfigs';\n`,
  sl_sales_customer: `export * from './hooks/useCustomerForm';\nexport * from './type';\n`,
  sl_finance_sales: `export * from './hooks/useFinanceSalesForm';\nexport * from './types';\n`,
  sl_sales_agent: `export * from './hooks/useSalesAgent';\nexport * from './type';\n`,
  sl_sales_booking_approval: `export * from './types/approval.types';\n`,
  sl_sales_booking_refund: `export * from './hooks/useBookingRefundForm';\nexport * from './types/booking-refund.types';\n`,
  sl_sales_booking_refund_approval: `export * from './hooks/useBookingRefundApproval';\n`,
  sl_sales_dashboard: `export * from './hooks/useSalesDashboard';\nexport * from './api';\nexport * from './store';\nexport * from './types';\nexport * from './utils/columns';\n`,
  sl_sales_deposit_receipt: `export * from './hooks/useDepositReceiptForm';\n`,
  sl_sales_finance: `export * from './hooks/useSalesFinanceForm';\nexport * from './types';\nexport * from './type';\n`,
  sl_sales_income_contract: `export * from './hooks/useIncomeContract';\nexport * from './constants';\n`,
  sl_sales_installment: `export * from './hooks/useCreditApprovalForm';\nexport * from './hooks/useCreditRequestForm';\nexport * from './hooks/useInstallmentContractForm';\nexport * from './hooks/useSalesInstallmentContract';\nexport * from './type';\nexport * from './types';\nexport * from './constants/creditApprovalTabs';\nexport * from './utils/creditApprovalUtils';\n`,
  sl_sales_order: `export * from './hooks/useSalesOrder';\nexport * from './hooks/useSalesOrderForm';\nexport * from './types';\n`,
  sl_sales_tools: `export * from './types';\n`,
  sl_sales_transaction: `export * from './hooks';\nexport * from './types';\n`,
  sl_sales_valuation: `export * from './hooks/useValuationRecordForm';\nexport * from './hooks/useValuationRequestForm';\nexport * from './utils/valuationStorage';\n`,
  sl_sales_shared: `export * from './types';\nexport * from './utils/accessoryHelpers';\n`,
};

for (const [entity, content] of Object.entries(indexTemplates)) {
  const indexPath = path.join(slDir, entity, 'index.ts');
  if (fs.existsSync(path.join(slDir, entity)) && !fs.existsSync(indexPath)) {
    fs.writeFileSync(indexPath, content);
    console.log(`Created ${entity}/index.ts`);
  }
}

// Step 4: Update sl/index.ts
const slIndexPath = path.join(slDir, 'index.ts');
let slIndex = fs.readFileSync(slIndexPath, 'utf8');
const newExports = Object.values(MODULE_MAP)
  .map((e) => `export * from './${e}';`)
  .join('\n');
if (!slIndex.includes('sl_cash_sales')) {
  slIndex = `${slIndex.trim()}\n${newExports}\n`;
  fs.writeFileSync(slIndexPath, slIndex);
  console.log('Updated sl/index.ts');
}

// Step 5: Fix features/sales-booking/index.ts
const bookingIndex = path.join(ROOT, 'features/sales/sales-booking/index.ts');
if (fs.existsSync(bookingIndex)) {
  let bi = fs.readFileSync(bookingIndex, 'utf8');
  bi = bi.replace(
    "export * from '@/regionAPI/sl/pageHooks/sales-booking/types';\n",
    '',
  );
  fs.writeFileSync(bookingIndex, bi);
}

// Step 6: Remove pageHooks directory
if (fs.existsSync(pageHooksDir)) {
  fs.rmSync(pageHooksDir, { recursive: true, force: true });
  console.log('Deleted regionAPI/sl/pageHooks');
}

console.log('Migration complete');
