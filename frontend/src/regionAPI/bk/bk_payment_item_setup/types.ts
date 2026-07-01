export interface PaymentItemFormData {
  payment_item_code: string;
  payment_item_name: string;
  receiving_account_code: string;
  receiving_account_name: string;
  payment_account_code: string;
  payment_account_name: string;
  other_receivable_account_code: string;
  other_receivable_account_name: string;
  wht_percentage: number | '';
  description: string;
  includes_vat: boolean;
  is_expense_side: boolean;
  show_paid_on_behalf_of_finance: boolean;
  is_registration_fee: boolean;
  is_active: boolean;
}

export interface PaymentItemItem extends PaymentItemFormData {
  id: number;
}

export interface ChartOfAccount {
  account_code: string;
  account_name: string;
  account_type: string;
  account_group: string;
  [key: string]: unknown;
}

export interface PaymentItemCodeLookup {
  code: string;
  name: string;
  description: string;
  [key: string]: unknown;
}
