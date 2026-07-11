// RegionAPI: Type definitions
// File: pd\pd_product_brand\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

// ข้อมูลยี่ห้อสินค้าในฝั่ง UI หลัง map จาก backend แล้ว
export interface PdProductBrandRecord {
  st_warehouses_id?: any; // auto-injected
  // primary key จาก backend (pd lookup response)
  id: number;
  // ชื่อยี่ห้อจาก backend (pd lookup response)
  name: string;
  // รหัสยี่ห้อจาก backend ใช้ตอนนำเข้า Excel ที่ส่งรหัสมา
  code?: string;
  // หมายเหตุ
  remark?: string;
  // ประเภทสินค้าที่อ้างอิง
  product_type_id?: number | null;
  product_type_name?: string;
  // สถานะการใช้งาน
  is_active?: boolean;
}

// compatibility layer สำหรับหน้าจอเดิมที่ยังใช้คีย์ brand_id/brand_name
export interface PdProductBrandViewModel {
  id: number;
  brand_id: number;
  brand_name: string;
  product_type_id?: number | null;
  product_type_name?: string;
  remark?: string;
  is_active: boolean;
}

// payload create/update ตาม backend NameCodeUpsertRequest
export interface PdProductBrandUpsertPayload {
  // map ไป backend field `name`
  name: string;
  // map ไป backend field `code`
  code?: string;
  // ประเภทสินค้าที่อ้างอิง
  product_type_id?: number | null;
  // map ไป backend field `remark`
  remark?: string;
  // map ไป backend field `is_active`
  is_active?: boolean;
}
