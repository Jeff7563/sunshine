// RegionAPI: Types & constants
// File: pd\productSetupWizardTypes.ts
// Purpose: ชนิดข้อมูล + ค่าเริ่มต้น + label ที่ใช้ร่วมกันในหน้าประกอบสินค้า
//   - ฟอร์มกรอก (ProductFormData) และแถวตาราง (ProductSetupItem)
//   - สถานะอนุมัติ, quick-add modal, ข้อความ label ที่แสดงบน UI
// ไม่มี React/API — แยกไว้ให้ controller และ UI import ร่วมกันได้โดยไม่วน dependency

/** สถานะอนุมัติของสินค้าที่ประกอบแล้ว (สอดคล้อง pd_master_vehicles.approval_status) */
export type ProductApprovalStatus = 'draft' | 'pending' | 'approved';

/** ค่าในฟอร์มกรอก/แก้ไขของ wizard */
export interface ProductFormData {
  type_id: number;
  type_name: string;
  brand_id: number;
  brand_name: string;
  model_id: number;
  model_name: string;
  submodel_id: number;
  submodel_name: string;
  style_id: number;
  style_name: string;
  segment_id: number;
  segment_name: string;
  color_ids: number[];
  size_id: number;
  size_name: string;
  cost_price: string;
  selling_price: string;
  selling_price_vat: string;
  approval_status: ProductApprovalStatus;
}

/** แถวในตารางรายการหลังประกอบสินค้าแล้ว (ฟอร์ม + id + ชื่อสีที่ resolve แล้ว) */
export interface ProductSetupItem extends ProductFormData {
  id: number;
  color_names: string;
}

/** ประเภท modal เพิ่มข้อมูล master แบบเร็ว (+เพิ่ม แบรนด์/รุ่น/สี/ฯลฯ) */
export type ProductSetupModalType =
  | 'brand'
  | 'model'
  | 'submodel'
  | 'style'
  | 'color'
  | 'size'
  | 'segment'
  | null;

/** ฟอร์มย่อยใน quick-add modal */
export interface ProductQuickAddForm {
  name: string;
  code: string;
  remark: string;
  is_active: boolean;
  product_type_id: number | '';
}

export const PRODUCT_SETUP_INITIAL_FORM: ProductFormData = {
  type_id: 0,
  type_name: '',
  brand_id: 0,
  brand_name: '',
  model_id: 0,
  model_name: '',
  submodel_id: 0,
  submodel_name: '',
  style_id: 0,
  style_name: '',
  segment_id: 0,
  segment_name: '',
  color_ids: [],
  size_id: 0,
  size_name: '',
  cost_price: '',
  selling_price: '',
  selling_price_vat: '',
  approval_status: 'draft',
};

export const PRODUCT_SETUP_INITIAL_QUICK_ADD: ProductQuickAddForm = {
  name: '',
  code: '',
  remark: '',
  is_active: true,
  product_type_id: '',
};

export const PRODUCT_APPROVAL_STATUS_LABELS: Record<ProductApprovalStatus, string> = {
  draft: 'ฉบับร่าง',
  pending: 'รออนุมัติ',
  approved: 'อนุมัติแล้ว',
};

export const PRODUCT_SETUP_MODAL_TITLES: Record<Exclude<ProductSetupModalType, null>, string> = {
  brand: 'เพิ่มแบรนด์ใหม่ (Brand)',
  model: 'เพิ่มรุ่นหลักใหม่ (Model)',
  submodel: 'เพิ่มรุ่นย่อยใหม่ (Submodel)',
  color: 'เพิ่มสีใหม่ (Color)',
  size: 'เพิ่มขนาดซีซีใหม่ (Size CC)',
  style: 'เพิ่มดีไซน์ใหม่ (Style)',
  segment: 'เพิ่มผลิตภัณฑ์โครงสร้างใหม่',
};

export function getApprovalStatusLabel(status: ProductApprovalStatus): string {
  return PRODUCT_APPROVAL_STATUS_LABELS[status] ?? status;
}
