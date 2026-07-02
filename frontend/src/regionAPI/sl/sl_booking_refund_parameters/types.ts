export type RefundApprovalStatusCode = 'pending' | 'approved' | 'rejected' | 'adjusted';

export interface SlBookingRefundApprovalStatusItem {
  id: number;
  status_code: RefundApprovalStatusCode;
  status_name: string;
  is_active: boolean;
}

export interface SlBookingRefundApprovalRemarkItem {
  id: number;
  remark_code: string;
  remark_name: string;
  is_active: boolean;
}

export interface SlBookingRefundParametersStore {
  statuses: SlBookingRefundApprovalStatusItem[];
  remarks: SlBookingRefundApprovalRemarkItem[];
}
