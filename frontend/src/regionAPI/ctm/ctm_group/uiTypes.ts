export interface CustomerGroupFormData {
  group_code: string;
  group_name: string;
  discount: number;
  is_active?: boolean;
}

export interface CustomerGroupFormState {
  group_code: string;
  group_name: string;
  discount: number | string;
  is_active?: boolean;
}

export interface CustomerGroupResult extends CustomerGroupFormData {
  id: number;
  is_active?: boolean;
}

export type CustomerGroupItem = CustomerGroupResult;
