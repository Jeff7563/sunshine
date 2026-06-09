import type { BookingRefundApprovalRemarkItem, BookingRefundApprovalStatusItem } from '../types';

const STORAGE_KEY = 'SUNSHINE_BOOKING_REFUND_APPROVAL_PARAMETERS';

const DEFAULT_STATUSES: BookingRefundApprovalStatusItem[] = [
  { id: 1, status_code: 'pending', status_name: 'รออนุมัติ', is_active: true },
  { id: 2, status_code: 'approved', status_name: 'อนุมัติคืนเงิน', is_active: true },
  { id: 3, status_code: 'rejected', status_name: 'ไม่อนุมัติ', is_active: true },
  { id: 4, status_code: 'adjusted', status_name: 'ปรับปรุงเป็นรายได้อื่น', is_active: true },
];

const DEFAULT_REMARKS: BookingRefundApprovalRemarkItem[] = [
  { id: 1, remark_code: 'refund_overpayment', remark_name: 'เก็บเงินเกินลูกค้า', is_active: true },
  { id: 2, remark_code: 'loan_rejected', remark_name: 'สินเชื่อไม่อนุมัติ', is_active: true },
  { id: 3, remark_code: 'customer_cancelled', remark_name: 'ลูกค้ายกเลิกการจอง', is_active: true },
  { id: 4, remark_code: 'document_issue', remark_name: 'เอกสารไม่ครบ', is_active: true },
];

interface BookingRefundParametersStore {
  statuses: BookingRefundApprovalStatusItem[];
  remarks: BookingRefundApprovalRemarkItem[];
}

const defaultStore: BookingRefundParametersStore = {
  statuses: DEFAULT_STATUSES,
  remarks: DEFAULT_REMARKS,
};

const getStore = (): BookingRefundParametersStore => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultStore));
    return defaultStore;
  }

  try {
    const parsed = JSON.parse(stored) as BookingRefundParametersStore;
    if (!parsed || !Array.isArray(parsed.statuses) || !Array.isArray(parsed.remarks)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultStore));
      return defaultStore;
    }
    return parsed;
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultStore));
    return defaultStore;
  }
};

export const bookingRefundParametersApi = {
  getAll: async (): Promise<BookingRefundParametersStore> => {
    await new Promise((resolve) => setTimeout(resolve, 150));
    return getStore();
  },

  resetDefaults: async (): Promise<BookingRefundParametersStore> => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultStore));
    return defaultStore;
  },
};
