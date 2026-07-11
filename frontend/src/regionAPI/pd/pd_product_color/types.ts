// RegionAPI: Type definitions
// File: pd\pd_product_color\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

import type { PdLookupItem, PdNameCodeUpsertPayload } from '../pd_shared';

// สีผูกกับยี่ห้อรถ (Yamaha / Honda มีรหัสสีคนละชุด) จึงพก brand_id/brand_name เพิ่มจาก lookup มาตรฐาน
export interface PdProductColorRecord extends PdLookupItem {
  brand_id?: number | null;
  brand_name?: string | null;
}

// payload create/update: brand_id จำเป็น (backend บังคับ)
export interface PdProductColorUpsertPayload extends PdNameCodeUpsertPayload {
  brand_id: number;
}
