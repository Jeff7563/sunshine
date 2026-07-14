// รูปแบบที่ backend ส่ง/รับจริง (/api/doc-status-docs → ตาราง doc_status_docs)
// ประเภทสินค้าอ้างอิงตาราง pd_product_type ผ่าน pd_product_type_id
export interface DocStatusDocRecord {
  id: number;
  name: string;
  code?: string | null;
  remark?: string | null;
  pd_product_type_id?: number | null;
  is_active: boolean;
}

export interface DocStatusDocUpsertPayload {
  name: string;
  code?: string;
  remark?: string;
  pd_product_type_id?: number | null;
  is_active?: boolean;
}

export interface DocumentStatusItem {
  id: number;
  document_status_id: number;
  document_status_code: string;
  document_status_name: string;
  document_status_remarks?: string;
  pd_product_type_id: number | null;
  product_type_name: string;
  is_active?: boolean;
  isActive?: boolean;
}

export interface DocumentStatusFormData {
  document_status_code: string;
  document_status_name: string;
  document_status_remarks: string;
  pd_product_type_id: number | null;
  is_active: boolean;
}
