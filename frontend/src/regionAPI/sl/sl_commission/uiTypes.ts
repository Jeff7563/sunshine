export interface CommissionItem {
  id: number;
  commission_id: number;
  brand_id: number;
  brand_name?: string;
  model_id: number;
  model_name?: string;
  commission_amount: number;
  remark?: string;
  is_active: boolean;
  isActive?: boolean;
}

export interface CommissionFormData {
  brand_id: number;
  model_id: number;
  commission_amount: number | '';
  remark: string;
  is_active: boolean;
}

export const COMMISSION_INITIAL_FORM: CommissionFormData = {
  brand_id: 0,
  model_id: 0,
  commission_amount: '',
  remark: '',
  is_active: true,
};
