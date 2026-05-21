import type { PdLookupItem } from '../pd_shared';

export type PdProductSubmodelRecord = PdLookupItem;

export interface PdProductSubmodelUpsertPayload {
  // FK ไป pd_product_model
  model_id: number;
  // ชื่อรุ่นย่อย
  submodel_name: string;
  // รหัสรุ่นย่อย
  submodel_code?: string;
  // หมายเหตุ
  remark?: string;
  // สถานะการใช้งาน
  is_active?: boolean;
}
