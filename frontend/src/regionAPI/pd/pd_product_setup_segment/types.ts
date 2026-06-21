// RegionAPI: Type definitions
// File: pd\pd_product_setup_segment\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface PdProductSegmentRecord {
  id: number;
  code: string;
  name: string;
  is_active?: boolean;
}

export interface PdProductSegmentViewModel {
  id: number;
  Segment_id: number;
  Segment_code: string;
  Segment_name: string;
  is_active: boolean;
}

export interface PdProductSegmentUpsertPayload {
  code: string;
  name: string;
  is_active?: boolean;
}
