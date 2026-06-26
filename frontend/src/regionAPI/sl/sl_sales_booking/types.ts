// RegionAPI: Type definitions
// File: sales\sales_booking\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export const PRODUCT_TYPE_OPTIONS = [
  { code: '1', name: 'รถจักรยานยนต์' },
  { code: '2', name: 'รถยนต์' },
  { code: '3', name: 'รถไฟฟ้า' },
  { code: '4', name: 'สกูตเตอร์' },
];

export const VEHICLE_STATUS_OPTIONS = [
  { code: '1', name: 'พร้อมจำหน่าย' },
  { code: '2', name: 'รอนำเข้า' },
  { code: '3', name: 'จองแล้ว' },
  { code: '4', name: 'ส่งมอบแล้ว' },
];

export const WAREHOUSE_OPTIONS = [
  { code: 'WH-01', name: 'โกดังเก็บของ 01' },
  { code: 'WH-02', name: 'โกดังเก็บของ 02' },
  { code: 'WH-03', name: 'โกดังเก็บของ 03' },
];

export const PREFIX_OPTIONS = [
  { code: 'นาย', name: 'นาย' },
  { code: 'นาง', name: 'นาง' },
  { code: 'นางสาว', name: 'นางสาว' },
];

export interface SalesBookingAccessoryItem {
  id: number;
  code: string;
  name: string;
  is_gift: 'Y' | 'N' | 'A';
  quantity: number;
  unit_price: number;
  discount: number;
  source: 'internal' | 'external';
}

export interface SalesBookingFormData {
  booking_code: string;
  booking_date: string;
  branch_id: number;
  branch_code: string;
  branch_name: string;
  customer_id: string;
  quotation_no: string;
  credit_approval_no: string;
  prefix: string;
  first_name: string;
  last_name: string;
  booker_code: string;
  salesperson_code: string;
  tax_rate: number;
  product_type: string;
  vehicle_brand: string;
  vehicle_model: string;
  warehouse_code: string;
  vehicle_style: string;
  brand: string;
  model: string;
  variant: string;
  color: string;
  size: string;
  vehicle_status: string;
  vehicle_price: number;
  vehicle_discount: number;
  accessories: SalesBookingAccessoryItem[];
  remark: string;
  po_no: string;
  proratePolicyNo: string;
  invoice_no: string;
  invoice_date: string;
  tax_invoice_no: string;
  tax_invoice_date: string;
  refund_number: string;
  deposit_refund_date: string;
  deposit_refund_no: string;
  debt_reduction_number: string;
  debt_reduction_date: string;
  cn_booking_no: string;
  cn_booking_date: string;
  total_price: number;
  total_price_vat: number;
  standard_price: number;
  booking_date_succeed: string;
  sale_code: string;
  vehicle: {
    brand_name: string;
    model_name: string;
    color_name: string;
    chassis_no: string;
    year: string;
  };
  salesperson: string;
  sale_date: string;
  sale_price: number;
  discount: number;
  net_price: number;
  payment_type: 'cash' | 'finance';
  finance_amount: number;
}

export interface SalesBookingItem extends SalesBookingFormData {
  id: number;
  vehicle_net: number;
  accessory_total: number;
  grand_total: number;
  status: 'pending' | 'completed' | 'cancelled';
  created_at: string;
  updated_at?: string;
}

export interface CreateSalesBookingRequest {
  booking_date: string;
  branch_id: number;
  customer_id?: string;
  first_name: string;
  last_name: string;
  prefix?: string;
  salesperson_code?: string;
  vehicle_model?: string;
  vehicle_price?: number;
  vehicle_discount?: number;
  accessories?: Omit<SalesBookingAccessoryItem, 'id'>[];
  remark?: string;
  payment_type: 'cash' | 'finance';
}

export interface UpdateSalesBookingRequest extends Partial<CreateSalesBookingRequest> {}

export interface SalesBookingListParams {
  search?: string;
  branch_id?: number;
  status?: 'pending' | 'completed' | 'cancelled';
  from_date?: string;
  to_date?: string;
}

export interface CustomerDetailInfo {
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
}
