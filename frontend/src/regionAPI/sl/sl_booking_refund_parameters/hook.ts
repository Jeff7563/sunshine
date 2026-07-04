import { useEffect, useState } from 'react';
import { slBookingRefundParametersAPI } from './api';
import type {
  SlBookingRefundApprovalRemarkItem,
  SlBookingRefundApprovalStatusItem,
} from './types';

export const useSlBookingRefundParameters = () => {
  const [statusOptions, setStatusOptions] = useState<SlBookingRefundApprovalStatusItem[]>([]);
  const [remarkOptions, setRemarkOptions] = useState<SlBookingRefundApprovalRemarkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slBookingRefundParametersAPI.getAll();
      setStatusOptions(result.statuses.filter((item) => item.is_active));
      setRemarkOptions(result.remarks.filter((item) => item.is_active));
    } catch {
      setError('ไม่สามารถโหลดพารามิเตอร์การอนุมัติคืนเงินมัดจำได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refetch();
  }, []);

  return {
    statusOptions,
    remarkOptions,
    loading,
    error,
    refetch,
  };
};

export { useSlBookingRefundParameters as useBookingRefundParameters };
