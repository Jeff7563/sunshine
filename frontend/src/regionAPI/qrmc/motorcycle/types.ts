export interface MotorcycleRecord {
  motorcycle_id: number;
  transfer_date?: string;
  cc_motorcycle?: string;
  model_motorcycle?: string;
  name_model_motorcycle?: string;
  mfg_motorcycle?: string;
  serial_motorcycle?: string;
  color_motorcycle?: string;
  year_motorcycle?: number;
  exp_tax?: string;
  brand_motorcycle?: string;
  chassis_motorcycle?: string;
  mileage_motorcycle?: number;
  license_motorcycle?: string;
  cash_price_motorcycle?: number;
  downpayment_motorcycle?: number;
  grade_motorcycle?: string;
  financed_amount_motorcycle?: number;
  created_at?: string;
  printed_status?: number;
  printed_at?: string;
  qr_printed_at?: string;
  price_id?: number;
  status_motorcycle_approve?: string;
}

export type Motorcycle = MotorcycleRecord;

export interface MotorcycleQuery {
  page: number;
  limit: number;
  search?: string;
  sort_by: string;
  sort_dir_asc: boolean;
  duplicates: boolean;
  status_motorcycle_approve?: string;
  brand?: string;
  grade?: string;
  model?: string;
  color?: string;
}

export interface MotorcycleUpdateRecord {
  brand_motorcycle?: string;
  model_motorcycle?: string;
  cc_motorcycle?: string;
  year_motorcycle?: number;
  color_motorcycle?: string;
  license_motorcycle?: string;
  grade_motorcycle?: string;
  serial_motorcycle?: string;
  mileage_motorcycle?: number;
  chassis_motorcycle?: string;
  cash_price_motorcycle?: number;
  exp_tax?: string;
  financed_amount_motorcycle?: number;
  status_motorcycle_approve?: string;
}

export type MotorcycleUpdate = MotorcycleUpdateRecord;

export interface ImportRowRecord {
  transfer_date?: string;
  chassis?: string;
  serial?: string;
  brand?: string;
  model?: string;
  color?: string;
  cc?: string;
  mfg_date?: string;
  grade?: string;
  license?: string;
  exp_tax?: string;
  mileage?: number;
}

export type ImportRow = ImportRowRecord;

export interface DuplicateInfoRecord {
  license_motorcycle?: string;
  brand_motorcycle?: string;
  model_motorcycle?: string;
  existing_date?: string;
}

export type DuplicateInfo = DuplicateInfoRecord;

export interface ImportResultRecord {
  message: string;
  count: number;
  duplicates: DuplicateInfo[];
  total_processed: number;
}

export type ImportResult = ImportResultRecord;

export interface ApproveStatusRecord {
  motorcycle_approve_statuses_types_id: number;
  motorcycle_approve_statuses_types_code: string;
  motorcycle_approve_statuses_types_name: string;
}

export type ApproveStatus = ApproveStatusRecord;

export interface MotorcycleResponse {
  motorcycle_id: number;
  transfer_date?: string;
  cc_motorcycle?: string;
  model_motorcycle?: string;
  name_model_motorcycle?: string;
  mfg_motorcycle?: string;
  serial_motorcycle?: string;
  color_motorcycle?: string;
  year_motorcycle?: number;
  exp_tax?: string;
  brand_motorcycle?: string;
  chassis_motorcycle?: string;
  mileage_motorcycle?: number;
  license_motorcycle?: string;
  cash_price_motorcycle?: number;
  downpayment_motorcycle?: number;
  grade_motorcycle?: string;
  financed_amount_motorcycle?: number;
  created_at?: string;
  printed_status?: number;
  printed_at?: string;
  qr_printed_at?: string;
  price_id?: number;
  status_motorcycle_approve?: string;
}

export interface ListParamsRecord {
  page?: number;
  limit?: number;
  search?: string;
  sort_by?: string;
  sort_dir?: string;
  duplicates?: string;
  status_motorcycle_approve?: string;
  brand?: string;
  grade?: string;
  model?: string;
  color?: string;
}

export type ListParams = ListParamsRecord;

export interface ByIdsParamsRecord {
  ids?: string;
}

export type ByIdsParams = ByIdsParamsRecord;

export interface UpdateStatusBodyRecord {
  status_motorcycle_approve: string;
}

export type UpdateStatusBody = UpdateStatusBodyRecord;


export interface MotorcycleListParams {
  page: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortDir?: string;
  duplicatesOnly?: boolean;
  status_motorcycle_approve?: string;
  brand?: string;
  grade?: string;
  model?: string;
  color?: string;
}

export interface PaginatedMotorcycles {
  data: MotorcycleRecord[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
