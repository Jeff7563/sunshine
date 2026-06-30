// RegionAPI: Type definitions
// File: pd\pd_product_vehicle_source\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface PdVehicleSourceRecord {
  // source_id จาก backend
  id: number;
  // source_code จาก backend
  code: string;
  // source_name จาก backend
  name: string;
  // สถานะการใช้งาน
  is_active: boolean;
}

export interface PdVehicleSourceUpsertPayload {
  // map ไป backend field `code`
  code: string;
  // map ไป backend field `name`
  name: string;
  // map ไป backend field `is_active`
  is_active?: boolean;
}
