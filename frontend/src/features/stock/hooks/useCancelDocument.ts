import { useState, useCallback } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { StockCancelLog } from '../types';

/**
 * Hook สำหรับยกเลิกเอกสาร — บังคับกรอกเหตุผลผ่าน SweetAlert2
 * ใช้กับทุกเอกสาร: ใบรับรถ, ใบโอนย้าย, ใบเรียกเก็บ
 */
export const useCancelDocument = () => {
  const [cancelLogs, setCancelLogs] = useState<StockCancelLog[]>([]);
  const auth = useAuth();
  const account = auth?.account;
  let userName = 'System';
  if (account) {
    if (account.acc_fname) {
      userName = `${account.acc_fname} ${account.acc_lname}`;
    } else {
      userName = account.display_name || account.acc_user || 'User';
    }
  }

  const cancelDocument = useCallback(
    async (docType: string, docRefNo: string, docDate: string): Promise<StockCancelLog | null> => {
      const result = await Alert.fire({
        title: 'ยืนยันการยกเลิกเอกสาร',
        html: `<p class="text-sm text-gray-600 mb-2">เอกสาร: <b>${docRefNo}</b></p><p class="text-xs text-gray-400">กรุณาระบุเหตุผลที่ต้องการยกเลิก</p>`,
        input: 'textarea',
        inputPlaceholder: 'เหตุผลที่ยกเลิก...',
        inputAttributes: { 'aria-label': 'เหตุผลที่ยกเลิก' },
        showCancelButton: true,
        confirmButtonText: 'ยืนยันยกเลิก',
        cancelButtonText: 'ไม่ยกเลิก',
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
        inputValidator: (value) => {
          if (!value?.trim()) return 'กรุณาระบุเหตุผลที่ยกเลิก';
          return null;
        },
      });

      if (!result.isConfirmed) return null;

      const newLog: StockCancelLog = {
        cancel_id: `CAN-${Date.now()}`,
        doc_type: docType,
        doc_ref_no: docRefNo,
        doc_date: docDate,
        cancelled_by: userName,
        cancel_date: new Date().toISOString(),
        reason: result.value,
      };

      setCancelLogs((prev) => [newLog, ...prev]);
      console.log('[CancelDocument] Cancelled:', newLog);

      Alert.success(`ยกเลิก ${docRefNo} เรียบร้อย`);

      return newLog;
    },
    []
  );

  return { cancelLogs, cancelDocument };
};
