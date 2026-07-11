// RegionAPI: Shared module
// File: pd\pd_shared.ts
// Purpose: PD domain shared types and API response helpers.

export {
  type ApiResponse as PdApiResponse,
  unwrapRow as unwrapPdRow,
  unwrapRows as unwrapPdRows,
} from '@/regionAPI/shared/apiResponse';

// โครงสร้าง lookup มาตรฐานของ backend pd_product
export interface PdLookupItem {
  st_warehouses_id?: any; // auto-injected
  id: number;
  name: string;
  // รหัสอ้างอิงจาก backend (เช่น รหัสรุ่น/รหัสสี) ใช้ตอนนำเข้า Excel ที่ส่งรหัสมาแทนชื่อ
  code?: string;
  remark?: string;
  is_active?: boolean;
}

// payload สำหรับ endpoint กลุ่ม Name + remark + is_active
export interface PdNameOnlyUpsertPayload {
  name: string;
  remark?: string;
  is_active?: boolean;
}

// payload สำหรับ endpoint กลุ่ม Name + code + remark + is_active
export interface PdNameCodeUpsertPayload {
  name: string;
  code?: string;
  remark?: string;
  is_active?: boolean;
}
