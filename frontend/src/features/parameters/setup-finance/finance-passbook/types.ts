export interface DepositAccount {
  passbook_id: number;
  id: number;
  account_number: string;
  bank_code: string;
  bank_name: string;
  description: string;
  account_code: string;
  account_name: string;
  notes?: string;
  is_active: boolean;
}

export interface DepositAccountFormData {
  account_number: string;
  bank_code: string;
  bank_name: string;
  description: string;
  account_code: string;
  account_name: string;
  notes?: string;
  is_active: boolean;
}

export interface BankLookup {
  bank_code: string;
  bank_name: string;
  bank_description?: string;
  [key: string]: unknown;
}

export interface ChartOfAccount {
  account_code: string;
  account_name: string;
  account_type: string;
  account_group: string;
  [key: string]: unknown;
}
