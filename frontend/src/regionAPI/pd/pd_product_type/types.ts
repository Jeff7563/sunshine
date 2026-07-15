// RegionAPI: Type definitions
// File: pd\pd_product_type\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface PdProductTypeRecord {
  // product_type_id จาก backend
  category_id: number;
  // product_type_code จาก backend
  category_code?: string;
  // product_type_name จาก backend
  pd_product_type_name: string;
  // หมายเหตุของประเภทสินค้า
  remark?: string;
  // ยี่ห้อที่ผูก
  brand_id?: number | null;
  brand_name?: string;
  // สถานะการใช้งาน
  is_active: boolean;
}

export interface PdProductTypeUpsertPayload {
  // map ไป backend field `code`
  code: string;
  // map ไป backend field `name`
  name: string;
  // map ไป backend field `remark`
  remark?: string;
  // map ไป backend field `brand_id`
  brand_id?: number | null;
  // map ไป backend field `is_active`
  is_active?: boolean;
}
