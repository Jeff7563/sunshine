export type RefundStatus = 'pending' | 'approved' | 'rejected' | 'adjusted';
export type RefundMethod = 'cash' | 'transfer';

export interface EvidenceImages {
  id_card?: string;
  bank_book?: string;
  consent_letter?: string;
  other_1?: string;
  other_2?: string;
}

export interface BookingRefund {
  id: string;
  refund_no: string;
  refund_date: string;
  refund_branch: string;
  booking_code: string;
  booking_branch: string;
  booking_receipt_no: string;
  customer_code: string;
  customer_name: string;
  refund_method: RefundMethod;
  recorder_name: string;
  credit_note_reason: string;
  credit_note_details: string;
  original_deposit_amount: number;
  refund_amount: number;
  difference_amount: number;
  revenue_recognition_code?: string;
  revenue_recognition_details?: string;
  remarks?: string;
  evidence_images: EvidenceImages;
  status: RefundStatus;
}
