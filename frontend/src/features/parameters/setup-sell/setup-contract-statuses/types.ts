export interface ContractStatusFormData {
  code: string;
  description: string;
  payment_notification: 'notify' | 'do_not_notify';
  is_active?: boolean;
}

export interface ContractStatusResult extends ContractStatusFormData {
  id: number;
}

export type ContractStatusItem = ContractStatusResult;
