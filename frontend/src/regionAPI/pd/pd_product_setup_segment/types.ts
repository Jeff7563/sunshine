export interface PdProductsegmentRecord {
  id?: number;
  pd_product_segment_id: number;
  pd_product_segment_code: string;
  pd_product_segment_name: string;
  company_os_id?: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type PdProductsegment = PdProductsegmentRecord;

export interface SegmentUpsertUpsertPayload {
  code: string;
  name: string;
  is_active?: boolean;
}

export type SegmentUpsertRequest = SegmentUpsertUpsertPayload;

export interface SegmentResponse {
  pd_product_segment_id: number;
  pd_product_segment_code: string;
  pd_product_segment_name: string;
  company_os_id?: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}


