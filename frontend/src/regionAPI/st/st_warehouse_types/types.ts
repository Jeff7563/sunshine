export interface StWarehouseTypeRecord {
  id: number;
  type_code: string;
  type_name: string;
  is_active: boolean;
  company_os_id: number | null;
  created_by: string | null;
  updated_by: string | null;
}

export interface StWarehouseTypeUpsertPayload {
  type_code: string;
  type_name: string;
  is_active?: boolean;
}
