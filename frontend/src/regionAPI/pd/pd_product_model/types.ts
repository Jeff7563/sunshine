// RegionAPI: Type definitions
// File: pd\pd_product_model\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

import type { PdLookupItem } from '../pd_shared';

export type PdProductModelRecord = PdLookupItem & {
  // FK ไป pd_product_brand (runtime จาก api.toModelRecord)
  brand_id?: number;
};

export interface PdProductModelUpsertPayload {
  // FK ไป pd_product_brand
  brand_id: number;
  // ชื่อรุ่น
  model_name: string;
  // รหัสรุ่น
  model_code?: string;
  // หมายเหตุ
  remark?: string;
  // สถานะการใช้งาน
  is_active?: boolean;
}
