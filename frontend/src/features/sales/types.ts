export interface SalesAccessoryItem {
  id: number;
  code: string;
  name: string;
  is_gift: 'Y' | 'N';
  quantity: number;
  unit_price: number;
  discount: number;
  source: 'internal' | 'external';
}

export interface SalesBookingFormData {
  booking_code: string;
  booking_date: string;
  branch_id: number;
  customer_id: string;
  quotation_no: string;
  credit_approval_no: string;
  prefix: string;
  first_name: string;
  last_name: string;
  booker_code: string;
  salesperson_code: string;
  tax_rate: number;
  // vehicle
  product_type: string;
  brand: string;
  model: string;
  variant: string;
  color: string;
  size: string;
  vehicle_status: string;
  vehicle_price: number;
  vehicle_discount: number;
  remark: string;
  accessories: SalesAccessoryItem[];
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