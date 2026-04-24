export interface CreditorProfile {
  id: number;
  creditorType: 'individual' | 'legal-entity';
  creditorCode: string;
  creditorName: string;
  address: string;
  phone: string;
  email: string;
  creditDays: number;
  discount: number;
  accountCode: string;
  debtorAccountCode: string;
  taxId: string;
  organizationType: 'head-office' | 'branch';
  branch?: string;
  defaultPaymentMethod: 'cash' | 'credit' | 'advance';
}

export interface CreditorProfileFormData {
  creditorType: 'individual' | 'legal-entity';
  creditorCode: string;
  creditorName: string;
  address: string;
  phone: string;
  email: string;
  creditDays: number;
  discount: number;
  accountCode: string;
  debtorAccountCode: string;
  taxId: string;
  organizationType: 'head-office' | 'branch';
  branch?: string;
  defaultPaymentMethod: 'cash' | 'credit' | 'advance';
}