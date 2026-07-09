import { DocCreditRequestUpsertPayload } from '@/regionAPI/doc/doc_credit_request/types';
import type { DocCreditRequest } from '@/regionAPI/doc/doc_credit_request/types';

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
  raw?: DocCreditRequestUpsertPayload;
}

export type TabKey = 'list' | 'conditions' | 'guarantor' | 'history' | 'result';

export interface CreditApprovalFilters {
  branchCode: string;
  branchName: string;
  customerCode: string;
  customerName: string;
  requestDate: string;
  creditRequestNo: string;
}
