export interface BookingApprovalItem {
  id: number;
  booking_code: string;
  booking_date: string;
  branch_id: string;
  customer_code: string;
  customer_name: string;
  salesperson_code: string;
  brand: string;
  model: string;
  style: string;
  color: string;
  size: string;
  condition: string;
  approval_status: 'pending' | 'approved' | 'rejected' | 'wait_order';
  remark: string;
  appointment_date: string;
  total_booking_amount: number;
  chassis_no?: string;
  warehouse?: string;
}

export const mockBookingApprovalItems: BookingApprovalItem[] = [
  {
    id: 1,
    booking_code: 'BK-2026-0001',
    booking_date: '2026-06-01',
    branch_id: 'BR001',
    customer_code: 'CUS-001',
    customer_name: 'สมชาย ใจดี',
    salesperson_code: 'SP-001',
    brand: 'HONDA',
    model: 'WAVE 110i',
    style: 'SPOKE',
    color: 'RED',
    size: '110CC',
    condition: 'ใหม่',
    approval_status: 'pending',
    remark: '',
    appointment_date: '2026-06-15',
    total_booking_amount: 1000,
  },
  {
    id: 2,
    booking_code: 'BK-2026-0002',
    booking_date: '2026-06-02',
    branch_id: 'BR001',
    customer_code: 'CUS-002',
    customer_name: 'สมหญิง รักดี',
    salesperson_code: 'SP-002',
    brand: 'YAMAHA',
    model: 'FINO',
    style: 'ALLOY',
    color: 'PINK',
    size: '125CC',
    condition: 'ใหม่',
    approval_status: 'wait_order',
    remark: 'รอสั่งรถจากศูนย์',
    appointment_date: '2026-06-20',
    total_booking_amount: 2000,
  }
];

export interface StockVehicle {
  id: number;
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  style: string;
  color: string;
  size: string;
  condition: string;
  branch_id: string;
  warehouse: string;
  status: 'พร้อมขาย' | 'จองแล้ว' | 'กำลังจัดส่ง';
  tag?: 'N' | 'T' | 'G'; // N=ไม่ระบุ, T=โอนรถ, G=ของแถม
}

export const mockStockVehicles: StockVehicle[] = [
  {
    id: 1,
    chassis_no: 'MLH-0001-HONDA',
    engine_no: 'ENG-0001',
    brand: 'HONDA',
    model: 'WAVE 110i',
    style: 'SPOKE',
    color: 'RED',
    size: '110CC',
    condition: 'ใหม่',
    branch_id: 'BR001',
    warehouse: 'WH-MAIN',
    status: 'พร้อมขาย',
    tag: 'N',
  },
  {
    id: 2,
    chassis_no: 'MLH-0002-HONDA',
    engine_no: 'ENG-0002',
    brand: 'HONDA',
    model: 'WAVE 110i',
    style: 'SPOKE',
    color: 'RED',
    size: '110CC',
    condition: 'ใหม่',
    branch_id: 'BR001',
    warehouse: 'WH-SUB',
    status: 'พร้อมขาย',
    tag: 'T',
  },
  {
    id: 3,
    chassis_no: 'MLH-0003-HONDA',
    engine_no: 'ENG-0003',
    brand: 'HONDA',
    model: 'WAVE 110i',
    style: 'ALLOY',
    color: 'BLACK',
    size: '110CC',
    condition: 'ใหม่',
    branch_id: 'BR001',
    warehouse: 'WH-MAIN',
    status: 'พร้อมขาย',
    tag: 'G',
  }
];

export interface BookingPaymentItem {
  id: number;
  color: string;
  size: string;
  condition: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  goods_value: number;
  vat_amount: number;
  net_price: number;
}
