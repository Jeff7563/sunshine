export interface PaymentTypeFormData {
  payment_code: string;
  payment_name: string;
  receiving_account_code: string;
  receiving_account_name: string;
  payment_account_code: string;
  payment_account_name: string;
  description: string;
  issue_receipt_immediately: boolean;
  send_to_payin: boolean;
  is_active: boolean;
}

export interface PaymentTypeItem extends PaymentTypeFormData {
  id: number;
}

export interface ChartOfAccount {
  account_code: string;
  account_name: string;
  account_type: string;
  account_group: string;
  [key: string]: unknown;
}

export interface PaymentCodeLookup {
  code: string;
  name: string;
  description: string;
  [key: string]: unknown;
}
