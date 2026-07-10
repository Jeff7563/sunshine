import { useCallback, useEffect, useState } from 'react';
import { docCreditRequestAPI } from '@/regionAPI/doc/doc_credit_request';
import {
  SalesInstallmentCreditRequestFormData,
  createEmptySalesInstallmentCreditRequestForm,
} from '@/regionAPI/sl/sl_sales_installment/type';
import { Alert } from '@/utils/alerts/sweetalert';
import type { CreditRequestRow, CreditStatus, TabKey } from '../types';
import { mapRecordToForm, mapRecordToRow } from '../utils/creditApprovalUtils';

export const useCreditApprovalForm = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('list');
  const [allRows, setAllRows] = useState<CreditRequestRow[]>([]);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const [formData, setFormData] = useState<SalesInstallmentCreditRequestFormData>(
    createEmptySalesInstallmentCreditRequestForm(),
  );
  const [listLoading, setListLoading] = useState(false);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const loadAll = useCallback(async () => {
    setListLoading(true);
    try {
      const records = await docCreditRequestAPI.list();
      setAllRows(records.map(mapRecordToRow));
    } catch {
      setAllRows([]);
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const selectRow = (row: CreditRequestRow) => {
    setSelectedRowId(row.id);
    setEditingId(row.id);
    setIsTransactionActive(true);
    if (row.raw) setFormData(mapRecordToForm(row.raw));
  };

  const resetForm = () => {
    setFormData(createEmptySalesInstallmentCreditRequestForm());
    setSelectedRowId(null);
    setEditingId(null);
    setIsTransactionActive(false);
  };

  const handleNew = () => {
    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'ข้อมูลที่เลือกจะถูกล้าง', 'warning').then((r) => {
        if (r.isConfirmed) resetForm();
      });
      return;
    }
    resetForm();
    setActiveTab('list');
  };

  const handleSave = async () => {
    if (!selectedRowId) {
      Alert.warning('กรุณาเลือกรายการ', 'เลือกใบคำขอสินเชื่อจากตารางก่อนบันทึก');
      return;
    }

    const { showSalesConfirmAlert } = await import('@/utils/alerts/salesConfirmAlert');
    const result = await showSalesConfirmAlert({
      title: 'ยืนยันบันทึกอนุมัติสินเชื่อ',
      headerTitle: formData.creditRequestNo,
      headerFields: [
        { label: 'ลูกค้า', value: formData.customerName || '-' },
        { label: 'สถานะ', value: formData.approvalStatus },
        { label: 'เลขที่อนุมัติ', value: formData.creditApprovalNo || '-' },
      ],
      summaryItems: [
        { label: 'ยอดขอสินเชื่อ', value: Number(formData.principalWithVat || 0), isTotal: true },
      ],
      note: 'ยืนยันบันทึกผลการพิจารณาสินเชื่อ',
    });

    if (!result.isConfirmed) return;

    try {
      await docCreditRequestAPI.updateStatus(selectedRowId, { status: formData.approvalStatus });
      Alert.success('สำเร็จ', 'บันทึกอนุมัติสินเชื่อเรียบร้อยแล้ว');
      await loadAll();
      resetForm();
    } catch {
      Alert.warning('บันทึกไม่สมบูรณ์', 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ — อัปเดตสถานะในเครื่องชั่วคราว');
      setAllRows((prev) =>
        prev.map((r) =>
          r.id === selectedRowId
            ? {
                ...r,
                status: formData.approvalStatus as CreditStatus,
                lock: formData.approvalStatus === 'L',
              }
            : r,
        ),
      );
    }
  };

  return {
    activeTab,
    setActiveTab,
    filteredRows: allRows,
    selectedRowId,
    selectRow,
    formData,
    setFormData,
    listLoading,
    handleSave,
    handleNew,
    resetForm,
    isTransactionActive,
    editingId,
    setIsTransactionActive,
  };
};
