// RegionAPI: Type definitions
// File: pd\pd_product_price\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.




//
// --- หมายเหตุสำหรับ Backend ---
//
// ความต่างจาก API ปัจจุบัน (สำคัญ):
// - color_id ฝั่ง frontend เป็น number[] (เลือกหลายสีตอนสร้าง / import Excel)
// - API ปัจจุบันยังส่ง/รับ color_id เป็นตัวเลขเดียว (number | null) ต่อ 1 price record
// - api.ts จะ normalize GET response (ตัวเลขเดียว → [ตัวเลข]) และแตก POST เป็นหลาย request ตามจำนวนสี
//
// ถ้า backend จะรองรับหลายสีใน request เดียว ให้เปลี่ยน POST/PUT body เป็น color_id: number[]
// แล้วลบ logic แตกสีใน api.ts ได้

export type PdProductPriceApprovalStatus = "draft" | "pending" | "approved";

export interface PdProductPriceRecord {
  price_id: number;
  product_type_id: number | null;
  condition_id: number | null;
  brand_id: number | null;
  model_id: number | null;
  design_style_id: number | null;
  /** ฝั่ง UI: หลายสีได้ (สร้างใหม่/import) | ฝั่ง API ปัจจุบัน: 1 record = 1 สี — api.ts แปลงให้ */
  color_id: number[];
  size_id: number | null;
  grade_id: number | null;
  /** ฟอร์มใหม่ใช้ null = ว่าง | ข้อมูลจาก API เป็นตัวเลข */
  cost_price_ex_vat: number | null;
  retail_price_inc_vat: number | null;
  remark: string;
  is_active: boolean | null;
  /** draft = ฉบับร่างแก้ไขได้ | pending = รออนุมัติ CEO | approved = อนุมัติแล้ว */
  approval_status?: PdProductPriceApprovalStatus;
}

export interface PdProductPriceUpsertPayload {
  product_type_id: number | null;
  condition_id: number | null;
  brand_id: number | null;
  model_id: number | null;
  design_style_id: number | null;
  /** ส่งหลายสีได้ — api.ts จะ POST ทีละสีจนกว่า backend รองรับ array ใน body เดียว */
  color_id: number[];
  size_id: number | null;
  grade_id: number | null;
  cost_price_ex_vat: number;
  retail_price_inc_vat: number;
  remark: string;
  is_active: boolean;
  approval_status?: PdProductPriceApprovalStatus;
}

export interface PdProductPriceImportPreviewRow {
  id: number;
  excelRow: number;
  sheetName: string;
  raw: Record<string, string>;
  data: PdProductPriceRecord;
  errors: string[];
  isDuplicateInSystem: boolean;
  isDuplicateInFile: boolean;
}

export interface PdProductPriceImportPreviewSheet {
  sheetName: string;
  headers: string[];
  rows: PdProductPriceImportPreviewRow[];
}

export type PdProductPriceTableRow = PdProductPriceRecord & { id: number };
