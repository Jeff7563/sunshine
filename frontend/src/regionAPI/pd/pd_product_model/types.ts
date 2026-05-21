import type { PdLookupItem } from '../pd_shared';

export type PdProductModelRecord = PdLookupItem;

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
