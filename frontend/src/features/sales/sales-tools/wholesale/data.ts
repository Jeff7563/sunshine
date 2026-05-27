import type { WholesaleCostAdjustmentFormData } from "./types";

export const INITIAL_FORM_DATA: WholesaleCostAdjustmentFormData = {
  branch_id: 0,
  contract_date: "",
  approval_number: "",
  contract_number: "",
  customer_id: "",
  customer_name: "",
  customer_first_name: "",
  customer_last_name: "",
  vat_type: "include",
  vat_rate: 7,
  payment_method: "",
  credit_term_days: "",
  due_date: "",
  salesperson_id: "",
  salesperson_name: "",
  sales_commission: "",
  vehicle_release_no: "",
  vehicle_release_date: "",
  is_active: true,
};

export interface BranchLookupItem {
  branch_id: number;
  branch_name: string;
}

export interface CustomerLookupItem {
  customer_id: string;
  customer_name: string;
  customer_address: string;
}

export interface SalespersonLookupItem {
  salesperson_id: string;
  salesperson_name: string;
}

export interface VatLookupItem {
  vat_id: number;
  vat_percentage: number;
}

export interface CommissionLookupItem {
  commission_id: number;
  commission_rate: number;
  commission_name: string;
}

export const branchLookupData: BranchLookupItem[] = [
  { branch_id: 1, branch_name: "สาขาหลัก (Main)" },
  { branch_id: 2, branch_name: "สาขาสุขุมวิท" },
  { branch_id: 3, branch_name: "สาขาสีลม" },
  { branch_id: 4, branch_name: "สาขาลาดพร้าว" },
  { branch_id: 5, branch_name: "สาขาบางนา" },
];

export const customerLookupData: CustomerLookupItem[] = [
  { customer_id: "C001", customer_name: "สมชาย ใจดี", customer_address: "123 ถนนสุขุมวิท กรุงเทพฯ" },
  { customer_id: "C002", customer_name: "วิภาดา รักษ์ดี", customer_address: "456 ถนนสีลม กรุงเทพฯ" },
  { customer_id: "C003", customer_name: "ประยุทธ์ จริงใจ", customer_address: "789 ถนนพหลโยธิน กรุงเทพฯ" },
  { customer_id: "C004", customer_name: "นภา สุขสันต์", customer_address: "321 ถนนลาดพร้าว กรุงเทพฯ" },
  { customer_id: "C005", customer_name: "อนุชิต มั่นคง", customer_address: "654 ถนนบางนา กรุงเทพฯ" },
];

export const salespersonLookupData: SalespersonLookupItem[] = [
  { salesperson_id: "S001", salesperson_name: "กิตติ สุขสันต์" },
  { salesperson_id: "S002", salesperson_name: "มานี มีตา" },
  { salesperson_id: "S003", salesperson_name: "สมศักดิ์ เข้มแข็ง" },
  { salesperson_id: "S004", salesperson_name: "วิชัย พาณิชย์" },
  { salesperson_id: "S005", salesperson_name: "สุดา รัตนา" },
];

export const vatLookupData: VatLookupItem[] = [
  { vat_id: 1, vat_percentage: 0 },
  { vat_id: 2, vat_percentage: 7 },
  { vat_id: 3, vat_percentage: 10 },
];

export const commissionLookupData: CommissionLookupItem[] = [
  { commission_id: 1, commission_rate: 0, commission_name: "ไม่รับค่านายหน้า" },
  { commission_id: 2, commission_rate: 3000, commission_name: "อัตราต่ำ" },
  { commission_id: 3, commission_rate: 5000, commission_name: "อัตราปกติ" },
  { commission_id: 4, commission_rate: 10000, commission_name: "อัตราสูง" },
  { commission_id: 5, commission_rate: 15000, commission_name: "อัตราพิเศษ" },
];

export const paymentMethodOptions = [
  { value: "cash", label: "เงินสด" },
  { value: "transfer", label: "โอนเงิน" },
  { value: "cheque", label: "เช็ค" },
];