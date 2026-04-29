export type CreditorType = 'individual' | 'legal-entity';
export type OrganizationType = 'head-office' | 'branch';
export type DefaultPaymentMethod = 'cash' | 'credit' | 'advance';

export interface CreditorProfile {
  id: number;
  creditorType: CreditorType;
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
  organizationType: OrganizationType;
  branch?: string;
  defaultPaymentMethod: DefaultPaymentMethod;
}

export interface CreditorProfileFormData {
  creditorType: CreditorType;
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
  organizationType: OrganizationType;
  branch?: string;
  defaultPaymentMethod: DefaultPaymentMethod;
}