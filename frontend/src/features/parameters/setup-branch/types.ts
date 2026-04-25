export interface BranchItem {
  id: number;
  branch_id?: number;
  branch_code: string;
  branch_name: string;
  address: string;
  org_type?: string;
  company_name?: string;
  branch_order?: number;
  branch_code_short?: string;
  province?: string;
  phone_number?: string;
  email?: string;
  is_active: boolean;
}

export interface BranchFormData {
  branch_code: string;
  branch_name: string;
  address: string;
  org_type: string;
  company_name: string;
  branch_order: number | '';
  branch_code_short: string;
  province: string;
  phone_number: string;
  email: string;
  is_active: boolean;
}
