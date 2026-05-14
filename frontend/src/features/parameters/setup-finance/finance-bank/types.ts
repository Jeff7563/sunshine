export interface BankItem {
  bank_id: number;
  id: number;
  bank_code: string;
  bank_name: string;
  bank_description?: string;
  is_active: boolean;
}

export interface BankFormData {
  bank_code: string;
  bank_name: string;
  bank_description: string;
  is_active: boolean;
}
