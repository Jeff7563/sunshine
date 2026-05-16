export interface DepositTypeFormData {
  code: string;
  name: string;
  is_active?: boolean;
}

export interface DepositTypeResult extends DepositTypeFormData {
  id: number;
}

export type DepositTypeItem = DepositTypeResult;
