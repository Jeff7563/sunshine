import api from '@/middleware/http';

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

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

export const slBookingRefundParametersAPI = {
  getAll: async (): Promise<SlBookingRefundParametersStore> => {
    const res = await api.get<ApiResponse<SlBookingRefundParametersStore>>(
      '/parameters/booking-refund-parameters',
    );
    const data = res.data?.data;
    if (!data || !Array.isArray(data.statuses) || !Array.isArray(data.remarks)) {
      return { statuses: [], remarks: [] };
    }
    return data;
  },

  resetDefaults: async (): Promise<SlBookingRefundParametersStore> => {
    const res = await api.post<ApiResponse<SlBookingRefundParametersStore>>(
      '/parameters/booking-refund-parameters/reset-defaults',
    );
    const data = res.data?.data;
    if (!data) return { statuses: [], remarks: [] };
    return data;
  },
};

export { slBookingRefundParametersAPI as bookingRefundParametersApi };
