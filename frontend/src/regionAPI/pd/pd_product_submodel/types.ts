// RegionAPI: Type definitions
// File: pd\pd_product_submodel\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

import type { PdLookupItem } from '../pd_shared';

export interface PdProductSubmodelRecord {
  id: number;
  name: string;
  model_id: number;
  model_name?: string;
  remark?: string;
  is_active: boolean;
}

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
