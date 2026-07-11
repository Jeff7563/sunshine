export interface PdProductsegmentRecord {
  id: number;
  code: string;
  name: string;
  is_active?: boolean;
}

export type PdProductsegment = PdProductsegmentRecord;

export interface SegmentUpsertPayload {
  code: string;
  name: string;
  is_active?: boolean;
}

export type SegmentUpsertRequest = SegmentUpsertPayload;

export interface SegmentResponse {
  pd_product_segment_id: number;
  pd_product_segment_code: string;
  pd_product_segment_name: string;
  company_os_id?: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}



export type PdProductSegmentUpsertPayload = SegmentUpsertPayload;
