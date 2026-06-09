import { useEffect, useState } from 'react';
import { bookingRefundParametersApi } from '../services/bookingRefundParametersApi';
import type { BookingRefundApprovalRemarkItem, BookingRefundApprovalStatusItem } from '../types';

export const useBookingRefundParameters = () => {
  const [statusOptions, setStatusOptions] = useState<BookingRefundApprovalStatusItem[]>([]);
  const [remarkOptions, setRemarkOptions] = useState<BookingRefundApprovalRemarkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchParameters = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await bookingRefundParametersApi.getAll();
      setStatusOptions(result.statuses.filter((item) => item.is_active));
      setRemarkOptions(result.remarks.filter((item) => item.is_active));
    } catch (err) {
      setError('ไม่สามารถโหลดพารามิเตอร์การอนุมัติคืนเงินมัดจำได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParameters();
  }, []);

  return {
    statusOptions,
    remarkOptions,
    loading,
    error,
    refetch: fetchParameters,
  };
};
