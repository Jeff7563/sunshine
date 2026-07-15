// RegionAPI: Type definitions
// File: pd\pd_product_price\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export type PdProductPriceApprovalStatus = "draft" | "pending" | "approved";

export type RegistrationPayer = "customer" | "shop";

export interface PdProductPriceCashSection {
  product_type_id: number | null;
  brand_id: number | null;
  model_id: number | null;
  design_style_id: number | null;
  cash_price: number | null;
  remark: string;
}

export interface PdProductPriceFinanceSection {
  product_type_id: number | null;
  brand_id: number | null;
  model_id: number | null;
  design_style_id: number | null;
  finance_amount: number | null;
  down_payment: number | null;
  down_percent: number | null;
  finance_after_down: number | null;
  interest_rate: number | null;
  installment_count: number | null;
  installment_amount: number | null;
  theft_insurance: number | null;
}

export interface PdProductPriceInsuranceSection {
  registration_payer: RegistrationPayer | "";
  registration_fee: number | null;
  theft_pa_1y: number | null;


}

/** ฟอร์ม UI — แยก 3 ส่วน เงินสด / เงินผ่อน / ประกัน */
export interface PdProductPriceFormData {
  price_id: number;
  is_active: boolean | null;
  approval_status?: PdProductPriceApprovalStatus;
  cash: PdProductPriceCashSection;
  finance: PdProductPriceFinanceSection;
  insurance: PdProductPriceInsuranceSection;
}

export interface PdProductPriceRecord {
  price_id: number;
  product_type_id: number | null;
  brand_id: number | null;
  model_id: number | null;
  design_style_id: number | null;
  /** @deprecated ใช้ cash.cash_price — คงไว้สำหรับ backward compat กับ backend */
  retail_price_inc_vat: number | null;
  remark: string;
  is_active: boolean | null;
  approval_status?: PdProductPriceApprovalStatus;
  cash?: PdProductPriceCashSection;
  finance?: PdProductPriceFinanceSection;
  insurance?: PdProductPriceInsuranceSection;
}

export interface PdProductPriceUpsertPayload {
  product_type_id: number | null;
  brand_id: number | null;
  model_id: number | null;
  design_style_id: number | null;
  retail_price_inc_vat: number;
  remark: string;
  is_active: boolean;
  approval_status?: PdProductPriceApprovalStatus;
  cash: PdProductPriceCashSection;
  finance: PdProductPriceFinanceSection;
  insurance: PdProductPriceInsuranceSection;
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
