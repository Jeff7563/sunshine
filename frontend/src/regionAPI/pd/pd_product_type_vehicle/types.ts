// RegionAPI: Type definitions
// File: pd\pd_product_type_vehicle\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface PdProductTypeVehicleRecord {
  // product_type_vehicle_id จาก backend
  id: number;
  // product_type_vehicle_name จาก backend
  name: string;
  // product_type_vehicle_code จาก backend
  code?: string | null;
  // หมายเหตุ
  remark?: string | null;
  // สถานะการใช้งาน
  is_active: boolean;
}

export interface PdProductTypeVehicleUpsertPayload {
  // map ไป backend field `name`
  name: string;
  // map ไป backend field `code`
  code?: string;
  // map ไป backend field `remark`
  remark?: string;
  // map ไป backend field `is_active`
  is_active?: boolean;
}
