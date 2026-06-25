export interface CompanyPrefixItem {
  id: number;
  prefix_id: number;
  prefix_code: string;
  prefix_name: string;
  prefix_remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface CompanyPrefixFormData {
  prefix_code: string;
  prefix_name: string;
  prefix_remark: string;
  is_active: boolean;
}

export interface CompanyPrefixApiResponse {
  prefix_id: number;
  prefix_code: string;
  prefix_name: string;
  prefix_remark?: string;
  is_active: boolean;
}

export interface CompanyPrefixApiPayload {
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}
