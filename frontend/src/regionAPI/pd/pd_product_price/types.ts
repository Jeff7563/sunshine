// RegionAPI: Type definitions
// File: pd\pd_product_price\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface PdProductPriceRecord {
  // primary key ของราคามาตรฐาน
  price_id: number;
  // FK ไปตารางประเภทสินค้า
  product_type_id?: number;
  // FK ไปตารางยี่ห้อ
  brand_id?: number;
  // FK ไปตารางดีไซน์สไตล์
  design_style_id?: number;
  // FK ไปตารางขนาด
  size_id?: number;
  // FK ไปตารางสี
  color_id?: number;
  // FK ไปตารางเกรด
  grade_id?: number;
  // FK ไปตารางสภาพ
  condition_id?: number;
  // FK ไปตารางรุ่น
  model_id?: number;
  // FK ไปตารางรุ่นย่อย
  submodel_id?: number;
  // FK ไปตารางสถานะ
  status_id?: number;
  // ต้นทุนไม่รวม VAT
  cost_price_ex_vat: number;
  // ราคาขายรวม VAT
  retail_price_inc_vat: number;
  // หมายเหตุ
  remark: string;
  // สถานะการใช้งาน
  is_active?: boolean;
}

export interface PdProductPriceUpsertPayload {
  product_type_id?: number | null;
  brand_id?: number | null;
  design_style_id?: number | null;
  size_id?: number | null;
  color_id?: number | null;
  grade_id?: number | null;
  condition_id?: number | null;
  model_id?: number | null;
  submodel_id?: number | null;
  status_id?: number | null;
  cost_price_ex_vat: number;
  retail_price_inc_vat: number;
  remark?: string;
  is_active?: boolean;
}
