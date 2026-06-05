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
  refund_no: string; // เลขที่ใบคืนมัดจำ
  refund_date: string; // วันที่คืนมัดจำ
  refund_branch: string; // สาขาที่คืนเงิน
  
  booking_code: string; // อ้างถึงเลขที่ใบจอง
  booking_branch: string; // สาขาที่จอง
  booking_receipt_no: string; // ใบกำกับรับเงินจอง
  
  customer_code: string; // รหัสลูกค้า
  customer_name: string; // ชื่อ-นามสกุลลูกค้า
  
  refund_method: RefundMethod; // คืนเงินโดย
  recorder_name: string; // ผู้บันทึกขอคืนเงิน
  
  credit_note_reason: string; // สาเหตุที่ลดหนี้
  credit_note_details: string; // รายละเอียดสาเหตุ
  
  original_deposit_amount: number; // ยอดเงินมัดจำเดิม
  refund_amount: number; // ยอดเงินคืนลูกค้า
  difference_amount: number; // มูลค่าส่วนต่าง
  
  revenue_recognition_code?: string; // รับรู้รายได้ (รหัสชำระค่า)
  revenue_recognition_details?: string; // รายละเอียดรับรู้รายได้
  
  remarks?: string; // หมายเหตุ
  
  evidence_images: EvidenceImages; // ไฟล์หลักฐาน 5 รูป
  
  status: RefundStatus; // สถานะ
}

export const mockBookingRefunds: BookingRefund[] = [
  {
    id: '1',
    refund_no: '98TR-241100001',
    refund_date: '2024-11-30',
    refund_branch: 'สำนักงานใหญ่',
    booking_code: '98RV-241100006',
    booking_branch: 'สาขาย่อย A',
    booking_receipt_no: 'RCP-2411-0001',
    customer_code: '98ARS0001471',
    customer_name: 'นางสาวพลอยไพลิน ไชยะมาตย์',
    refund_method: 'cash',
    recorder_name: 'รุ้งตะวัน วงค์เจริญ',
    credit_note_reason: 'A0002',
    credit_note_details: 'คืนเงินจองลูกค้าสินเชื่อไม่อนุมัติ',
    original_deposit_amount: 500,
    refund_amount: 500,
    difference_amount: 0,
    revenue_recognition_code: '',
    revenue_recognition_details: '',
    remarks: 'เก็บเงินเกินลูกค้า ยอดไม่หักจอง เลยต้องคืนเงินจองให้ลูกค้า',
    evidence_images: {
      id_card: 'https://images.unsplash.com/photo-1621360841013-c76831f17360?auto=format&fit=crop&q=80&w=400',
      bank_book: 'https://images.unsplash.com/photo-1589758438368-0ad531db3366?auto=format&fit=crop&q=80&w=400'
    },
    status: 'pending'
  },
  {
    id: '2',
    refund_no: '98TR-241100002',
    refund_date: '2024-11-28',
    refund_branch: 'สาขา 2',
    booking_code: '98RV-241100008',
    booking_branch: 'สาขา 2',
    booking_receipt_no: 'RCP-2411-0005',
    customer_code: 'CUS-00124',
    customer_name: 'นายสมชาย ใจดี',
    refund_method: 'transfer',
    recorder_name: 'สมศรี มีสุข',
    credit_note_reason: 'A0005',
    credit_note_details: 'ลูกค้ายกเลิกการจอง',
    original_deposit_amount: 1000,
    refund_amount: 800,
    difference_amount: 200,
    revenue_recognition_code: 'INC-001',
    revenue_recognition_details: 'หักค่าดำเนินการยกเลิก 200 บาท',
    remarks: '',
    evidence_images: {
      id_card: 'https://images.unsplash.com/photo-1621360841013-c76831f17360?auto=format&fit=crop&q=80&w=400',
      bank_book: 'https://images.unsplash.com/photo-1589758438368-0ad531db3366?auto=format&fit=crop&q=80&w=400',
      consent_letter: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&q=80&w=400'
    },
    status: 'approved'
  }
];
