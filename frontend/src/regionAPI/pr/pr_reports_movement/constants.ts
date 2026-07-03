import {
  BRANCH_LOOKUP,
  PRINTER_OPTIONS,
  PRODUCT_CODE_HINT,
  PRODUCT_GROUP_LOOKUP,
  PRODUCT_LOOKUP,
  type PrinterType,
} from '@/regionAPI/pr/shared';

export { BRANCH_LOOKUP, PRODUCT_LOOKUP, PRODUCT_GROUP_LOOKUP, PRINTER_OPTIONS, PRODUCT_CODE_HINT };

const today = new Date().toISOString().split('T')[0] ?? '';

export type MovementReportOption = 'payable' | 'balance';

export interface MovementReportFilter {
  fromDate: string;
  toDate: string;
  productGroupCode: string;
  productGroupName: string;
  branchCode: string;
  branchName: string;
  fromProductCode: string;
  toProductCode: string;
  reportOption: MovementReportOption;
  printerType: PrinterType;
  onlyMovementInMonth: boolean;
}

export const INITIAL_FILTER: MovementReportFilter = {
  fromDate: today,
  toDate: today,
  productGroupCode: '',
  productGroupName: '',
  branchCode: '',
  branchName: '',
  fromProductCode: '',
  toProductCode: '',
  reportOption: 'payable',
  printerType: 'dot-matrix',
  onlyMovementInMonth: false,
};

export const REPORT_OPTION_CHOICES: Array<{ id: MovementReportOption; label: string }> = [
  { id: 'payable', label: 'รายงานตามยอดจ่ายได้' },
  { id: 'balance', label: 'รายงานตามยอดคงเหลือ' },
];
