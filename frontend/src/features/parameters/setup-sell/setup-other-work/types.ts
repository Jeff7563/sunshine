export interface OtherWorkFormData {
  branch_id: number;
  branch_code: string;
  branch_name: string;
  product_code: string;
  product_name: string;
  uom: string;
  frt_rate: number | null;
  cost_per_unit: number | null;
  selling_price_per_unit: number | null;
  payment_code: string;
  payment_name: string;
  option: 'Y' | 'A';
  remark: string;
  is_active?: boolean;
}

export interface OtherWorkResult extends OtherWorkFormData {
  id: number;
}

export type OtherWorkItem = OtherWorkResult;

export type OptionType = 'Y' | 'A';

export interface OptionChoice {
  value: OptionType;
  label: string;
  description: string;
}
