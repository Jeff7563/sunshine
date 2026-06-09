export type RefundApprovalStatusCode = 'pending' | 'approved' | 'rejected' | 'adjusted';

export interface BookingRefundApprovalStatusItem {
  id: number;
  status_code: RefundApprovalStatusCode;
  status_name: string;
  is_active: boolean;
}

export interface BookingRefundApprovalRemarkItem {
  id: number;
  remark_code: string;
  remark_name: string;
  is_active: boolean;
}
