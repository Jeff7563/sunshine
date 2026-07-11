import { DocCreditUpsertPayload } from '@/regionAPI/doc/doc_credit_request/types';
import type { SalesInstallmentCreditRequestFormData } from '@/regionAPI/sl/sl_sales_installment/type';
import { createEmptySalesInstallmentCreditRequestForm } from '@/regionAPI/sl/sl_sales_installment/type';
import type { CreditRequestRow, CreditStatus } from '../types';

const num = (v: string | number | null | undefined) => Number(v) || 0;

export const STATUS_ROW_TEXT: Record<string, string> = {
  W: 'text-gray-900 font-medium',
  P: 'text-blue-600 font-medium',
  C: 'text-emerald-600 font-medium',
  R: 'text-red-600 font-medium',
  U: 'text-fuchsia-600 font-medium',
  L: 'text-amber-700 font-medium',
};

export const STATUS_LABEL: Record<string, string> = {
  W: 'รอพิจารณา',
  P: 'อนุมัติ',
  C: 'ทำสัญญาแล้ว',
  R: 'Reject',
  U: 'ยกเลิก',
  L: 'LOCK',
};

export function mapRecordToRow(record: DocCreditUpsertPayload): CreditRequestRow {
  const status = (record.approval_status || 'W') as CreditStatus;
  return {
    id: record.credit_request_id,
    branchCode: record.branch_code || '',
    creditRequestNo: record.credit_request_no,
    requestDate: record.request_date,
    customerName:
      record.customer_name || `${record.first_name || ''} ${record.last_name || ''}`.trim() || '-',
    amount: num(record.principal_with_vat),
    salespersonId: record.salesperson_id || '',
    lockBy: record.updated_by || '',
    lock: status === 'L',
    status,
    raw: record,
  };
}

export function mapRecordToForm(record: DocCreditUpsertPayload): SalesInstallmentCreditRequestFormData {
  const base = createEmptySalesInstallmentCreditRequestForm();
  return {
    ...base,
    branchCode: record.branch_code || '',
    branchName: record.branch_name || '',
    requestDate: record.request_date,
    creditRequestNo: record.credit_request_no,
    previousCreditRequestNo: record.previous_credit_request_no || '',
    applicationType: (record.application_type as SalesInstallmentCreditRequestFormData['applicationType']) || 'credit_sale',
    financeCompany: record.finance_company || '',
    approvalStatus: (record.approval_status as SalesInstallmentCreditRequestFormData['approvalStatus']) || 'W',
    customerId: String(record.customer_id ?? ''),
    customerCode: record.customer_code || '',
    customerName: record.customer_name || '',
    firstName: record.first_name || '',
    lastName: record.last_name || '',
    salespersonId: record.salesperson_id || '',
    salespersonName: record.salesperson_name || '',
    productType: record.product_type || '',
    brand: record.brand || '',
    model: record.model || '',
    variant: record.variant || '',
    color: record.color || '',
    size: record.size || '',
    vehicleUser: record.vehicle_user || '',
    carStatus: (record.car_status as SalesInstallmentCreditRequestFormData['carStatus']) || 'new',
    cashPriceWithVat: num(record.cash_price_with_vat),
    downPaymentWithVat: num(record.down_payment_with_vat),
    cashPriceBeforeVat: num(record.cash_price_before_vat),
    downPaymentBeforeVat: num(record.down_payment_before_vat),
    principalBeforeVat: num(record.principal_before_vat),
    principalWithVat: num(record.principal_with_vat),
    installmentMonths: record.installment_months || 0,
    installmentTerms: record.installment_terms || 0,
    interestRate: num(record.interest_rate),
    interestRatePeriod: (record.interest_rate_period as SalesInstallmentCreditRequestFormData['interestRatePeriod']) || 'month',
    hirePurchaseInterestRate: num(record.hire_purchase_interest_rate),
    totalInterest: num(record.total_interest),
    installmentPriceBeforeVat: num(record.installment_price_before_vat),
    installmentPerTermBeforeVat: num(record.installment_per_term_before_vat),
    installmentPriceWithVat: num(record.installment_price_with_vat),
    installmentPerTermWithVat: num(record.installment_per_term_with_vat),
    vatRate: num(record.vat_rate) || 7,
    lateFeeRate: num(record.late_fee_rate),
    gracePeriodDays: record.grace_period_days || 0,
    roundType: (record.round_type as SalesInstallmentCreditRequestFormData['roundType']) || 'none',
    principalSummary: num(record.principal_summary),
    vatSummary: num(record.vat_summary),
    interestSummary: num(record.interest_summary),
    contractTotal: num(record.contract_total),
    creditApproverId: record.credit_approver_id || '',
    creditApproverName: record.credit_approver_name || '',
    rejectionReason: record.rejection_reason || '',
    guarantors: (record.guarantors || []).map((g, i) => ({
      id: g.guarantor_id || i + 1,
      code: g.code || '',
      name: g.name || '',
      relation: g.relation || '',
    })),
    collaterals: (record.collaterals || []).map((c, i) => ({
      id: c.collateral_id || i + 1,
      code: c.code || '',
      detail: c.detail || '',
      note: c.note || '',
    })),
    remarks: record.remarks || '',
    creditApprovalNo: record.credit_approval_no || '',
    maxCreditScore: record.max_credit_score || '',
    creditScore: record.credit_score || '',
    approvalCreditScore: record.approval_credit_score || '',
  };
}

export function matchesStatusFilter(status: CreditStatus, filter: CreditStatus | ''): boolean {
  if (!filter) return true;
  if (filter === 'WLP') return status === 'W' || status === 'L' || status === 'P';
  return status === filter;
}

export const fmtMoney = (n: number) =>
  Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtDate = (iso: string) => {
  if (!iso) return '';
  const datePart = iso.split('T')[0] ?? iso;
  const parts = datePart.split('-');
  if (parts.length < 3) return iso;
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
};
