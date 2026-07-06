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
