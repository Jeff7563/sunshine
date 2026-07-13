import { useCallback, useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { bookingRefundParametersApi } from './api';
import { useBookingRefundParameters } from './queries';

export function useBookingRefundParametersPage() {
  const { statusOptions, remarkOptions, loading, error, refetch } = useBookingRefundParameters();
  const [isResetting, setIsResetting] = useState(false);

  const handleResetDefaults = useCallback(async () => {
    const result = await Alert.confirm(
      'ยืนยันการรีเซ็ต',
      'คุณต้องการรีเซ็ตพารามิเตอร์เป็นค่าเริ่มต้นหรือไม่?',
      'warning',
    );
    if (!result.isConfirmed) return;

    setIsResetting(true);
    try {
      await bookingRefundParametersApi.resetDefaults();
      await refetch();
      await Alert.success('รีเซ็ตสำเร็จ', 'พารามิเตอร์ถูกตั้งกลับเป็นค่าเริ่มต้นแล้ว');
    } catch (err) {
      console.error('Error resetting booking refund parameters:', err);
      await Alert.error(
        'รีเซ็ตไม่สำเร็จ',
        err instanceof Error ? err.message : 'ไม่สามารถรีเซ็ตพารามิเตอร์ได้',
      );
    } finally {
      setIsResetting(false);
    }
  }, [refetch]);

  return {
    statusOptions,
    remarkOptions,
    loading,
    error,
    isResetting,
    handleResetDefaults,
    refetch,
  };
}
