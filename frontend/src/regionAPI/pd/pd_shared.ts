// RegionAPI: Shared module
// File: pd\pd_shared.ts
// Purpose: Common helper utilities for API communication and typed responses.

export interface PdApiResponse<T> {
  success?: boolean;
  status?: string;
  data?: T;
  message?: string | null;
}

export const unwrapPdRows = <T>(res: PdApiResponse<T[]> | T[]): T[] => {
  if (Array.isArray((res as PdApiResponse<T[]>)?.data)) {
    return (res as PdApiResponse<T[]>).data ?? [];
  }
  return Array.isArray(res) ? res : [];
};

export const unwrapPdRow = <T>(res: PdApiResponse<T> | T): T | undefined => {
  return ((res as PdApiResponse<T>)?.data ?? res) as T | undefined;
};

// โครงสร้าง lookup มาตรฐานของ backend pd_product
export interface PdLookupItem {
  // primary key ของตารางปลายทาง
  id: number;
  // ชื่อที่ใช้แสดงผลใน dropdown/table
  name: string;
  // หมายเหตุ
  remark?: string;
  // สถานะการใช้งาน
  is_active?: boolean;
}

// payload สำหรับ endpoint กลุ่ม Name + remark + is_active
export interface PdNameOnlyUpsertPayload {
  // ชื่อหลักของ entity เช่น grade/status/condition/design style
  name: string;
  // หมายเหตุเพิ่มเติม
  remark?: string;
  // สถานะการใช้งาน
  is_active?: boolean;
}

// payload สำหรับ endpoint กลุ่ม Name + code + remark + is_active
export interface PdNameCodeUpsertPayload {
  // ชื่อหลักของ entity เช่น brand/size/color
  name: string;
  // โค้ดอ้างอิง
  code?: string;
  // หมายเหตุเพิ่มเติม
  remark?: string;
  // สถานะการใช้งาน
  is_active?: boolean;
}
