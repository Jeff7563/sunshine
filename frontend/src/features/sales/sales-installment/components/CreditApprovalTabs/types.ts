export type CreditStatus = 'W' | 'P' | 'C' | 'R' | 'U' | 'L' | 'WLP';

export interface CreditRequestRow {
  id: number;
  branchCode: string;
  creditRequestNo: string;
  requestDate: string;
  customerName: string;
  amount: number;
  salespersonId: string;
  lockBy: string;
  lock: boolean;
  status: CreditStatus;
}

export type TabKey = 'occupation' | 'address' | 'productDetails' | 'accessories' | 'guarantor' | 'contact' | 'attachments' | 'history' | 'result';
