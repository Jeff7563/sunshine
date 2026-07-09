import { DocCreditRequestUpsertPayload } from '@/regionAPI/doc/doc_credit_request/types';
import type { DocCreditRequest } from '@/regionAPI/doc/doc_credit_request/types';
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

export function mapRecordToRow(record: DocCreditRequestUpsertPayload): CreditRequestRow {
  const status = (record.approvalStatus || 'W') as CreditStatus;
  return {
    id: record.creditRequestId,
    branchCode: record.branchCode || '',
    creditRequestNo: record.creditRequestNo,
    requestDate: record.requestDate,
    customerName:
      record.customerName || `${record.firstName || ''} ${record.lastName || ''}`.trim() || '-',
    amount: num(record.principalWithVat),
    salespersonId: record.salespersonId || '',
    lockBy: record.updatedBy || '',
    lock: status === 'L',
    status,
    raw: record,
  };
}

export function mapRecordToForm(record: DocCreditRequestUpsertPayload): SalesInstallmentCreditRequestFormData {
  const base = createEmptySalesInstallmentCreditRequestForm();
  return {
    ...base,
    branchCode: record.branchCode || '',
    branchName: record.branchName || '',
    requestDate: record.requestDate,
    creditRequestNo: record.creditRequestNo,
    previousCreditRequestNo: record.previousCreditRequestNo || '',
    applicationType: (record.applicationType as SalesInstallmentCreditRequestFormData['applicationType']) || 'credit_sale',
    financeCompany: record.financeCompany || '',
    approvalStatus: (record.approvalStatus as SalesInstallmentCreditRequestFormData['approvalStatus']) || 'W',
    customerId: String(record.customerId ?? ''),
    customerCode: record.customerCode || '',
    customerName: record.customerName || '',
    firstName: record.firstName || '',
    lastName: record.lastName || '',
    salespersonId: record.salespersonId || '',
    salespersonName: record.salespersonName || '',
    productType: record.productType || '',
    brand: record.brand || '',
    model: record.model || '',
    variant: record.variant || '',
    color: record.color || '',
    size: record.size || '',
    vehicleUser: record.vehicleUser || '',
    carStatus: (record.carStatus as SalesInstallmentCreditRequestFormData['carStatus']) || 'new',
    cashPriceWithVat: num(record.cashPriceWithVat),
    downPaymentWithVat: num(record.downPaymentWithVat),
    cashPriceBeforeVat: num(record.cashPriceBeforeVat),
    downPaymentBeforeVat: num(record.downPaymentBeforeVat),
    principalBeforeVat: num(record.principalBeforeVat),
    principalWithVat: num(record.principalWithVat),
    installmentMonths: record.installmentMonths || 0,
    installmentTerms: record.installmentTerms || 0,
    interestRate: num(record.interestRate),
    interestRatePeriod: (record.interestRatePeriod as SalesInstallmentCreditRequestFormData['interestRatePeriod']) || 'month',
    hirePurchaseInterestRate: num(record.hirePurchaseInterestRate),
    totalInterest: num(record.totalInterest),
    installmentPriceBeforeVat: num(record.installmentPriceBeforeVat),
    installmentPerTermBeforeVat: num(record.installmentPerTermBeforeVat),
    installmentPriceWithVat: num(record.installmentPriceWithVat),
    installmentPerTermWithVat: num(record.installmentPerTermWithVat),
    vatRate: num(record.vatRate) || 7,
    lateFeeRate: num(record.lateFeeRate),
    gracePeriodDays: record.gracePeriodDays || 0,
    roundType: (record.roundType as SalesInstallmentCreditRequestFormData['roundType']) || 'none',
    principalSummary: num(record.principalSummary),
    vatSummary: num(record.vatSummary),
    interestSummary: num(record.interestSummary),
    contractTotal: num(record.contractTotal),
    creditApproverId: record.creditApproverId || '',
    creditApproverName: record.creditApproverName || '',
    rejectionReason: record.rejectionReason || '',
    guarantors: (record.guarantors || []).map((g, i) => ({
      id: g.guarantorId || i + 1,
      code: g.code || '',
      name: g.name || '',
      relation: g.relation || '',
    })),
    collaterals: (record.collaterals || []).map((c, i) => ({
      id: c.collateralId || i + 1,
      code: c.code || '',
      detail: c.detail || '',
      note: c.note || '',
    })),
    remarks: record.remarks || '',
    creditApprovalNo: record.creditApprovalNo || '',
    maxCreditScore: record.maxCreditScore || '',
    creditScore: record.creditScore || '',
    approvalCreditScore: record.approvalCreditScore || '',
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
