// RegionAPI: Type definitions
// File: pd\pd_product_design_style\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

import type { PdLookupItem, PdNameOnlyUpsertPayload } from '../pd_shared';

// brand_id/brand_name: ผูกแบบสินค้ากับยี่ห้อ (optional จนกว่า backend จะเพิ่มคอลัมน์ brand_id)
export interface PdProductDesignStyleRecord extends PdLookupItem {
  brand_id?: number | null;
  brand_name?: string | null;
}

export interface PdProductDesignStyleUpsertPayload extends PdNameOnlyUpsertPayload {
  brand_id?: number | null;
}
