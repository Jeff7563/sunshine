export interface SlDepositTypeFormData {
  code: string;
  name: string;
  is_active?: boolean;
}

export interface SlDepositTypeRecord extends SlDepositTypeFormData {
  id: number;
}

export type DepositTypeFormData = SlDepositTypeFormData;
export type DepositTypeItem = SlDepositTypeRecord;
export type DepositTypeResult = SlDepositTypeRecord;
