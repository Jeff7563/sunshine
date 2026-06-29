import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { docCreditRequestAPI } from '@/regionAPI/doc/doc_credit_request';
import {
  SalesInstallmentCreditRequestFormData,
  createEmptySalesInstallmentCreditRequestForm,
} from '../type';
import { Alert } from '@/utils/sweetalert';
import type { CreditApprovalFilters, CreditRequestRow, CreditStatus, TabKey } from '../components/CreditApprovalTabs/types';
import {
  mapRecordToForm,
  mapRecordToRow,
  matchesStatusFilter,
} from '../components/CreditApprovalTabs/creditApprovalUtils';

const emptyFilters = (): CreditApprovalFilters => ({
  branchCode: '',
  branchName: '',
  customerCode: '',
  customerName: '',
  requestDate: '',
  creditRequestNo: '',
});

export const useCreditApprovalForm = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>('list');
  const [filters, setFilters] = useState<CreditApprovalFilters>(emptyFilters);
  const [statusFilter, setStatusFilter] = useState<CreditStatus | ''>('');
  const [allRows, setAllRows] = useState<CreditRequestRow[]>([]);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const [formData, setFormData] = useState<SalesInstallmentCreditRequestFormData>(
    createEmptySalesInstallmentCreditRequestForm(),
  );
  const [listLoading, setListLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [modals, setModalsState] = useState({ branch: false, customer: false, creditRequest: false });

  const setModal = (key: 'branch' | 'customer' | 'creditRequest', open: boolean) =>
    setModalsState((prev) => ({ ...prev, [key]: open }));

  const setFiltersPatch = (patch: Partial<CreditApprovalFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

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

  const filteredRows = useMemo(() => {
    return allRows.filter((row) => {
      if (filters.branchCode && row.branchCode !== filters.branchCode) return false;
      if (filters.customerCode && row.raw?.customerCode !== filters.customerCode) return false;
      if (filters.creditRequestNo && row.creditRequestNo !== filters.creditRequestNo) return false;
      if (filters.requestDate && row.requestDate?.split('T')[0] !== filters.requestDate) return false;
      if (!matchesStatusFilter(row.status, statusFilter)) return false;
      return true;
    });
  }, [allRows, filters, statusFilter]);

  const customerLookupData = useMemo(() => {
    const map = new Map<string, string>();
    allRows.forEach((r) => {
      const code = r.raw?.customerCode;
      if (code) map.set(code, r.customerName);
    });
    return Array.from(map.entries()).map(([code, name]) => ({ code, name }));
  }, [allRows]);

  const selectRow = (row: CreditRequestRow) => {
    setSelectedRowId(row.id);
    setEditingId(row.id);
    setIsTransactionActive(true);
    if (row.raw) setFormData(mapRecordToForm(row.raw));
  };

  const handleSearch = async () => {
    setSearching(true);
    await loadAll();
    setSearching(false);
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

    const { showSalesConfirmAlert } = await import('@/utils/salesConfirmAlert.tsx');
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

  const handleUnlock = async () => {
    if (!selectedRowId) {
      Alert.warning('กรุณาเลือกรายการ', 'เลือกใบคำขอที่ถูก Lock ก่อน');
      return;
    }
    const row = allRows.find((r) => r.id === selectedRowId);
    if (!row?.lock) {
      Alert.warning('ไม่สามารถยกเลิก Lock', 'รายการนี้ไม่ได้อยู่ในสถานะ Lock');
      return;
    }
    const confirm = await Alert.confirm('ยกเลิกการ Lock?', 'ยืนยันยกเลิกการ Lock ใบคำขอนี้', 'warning');
    if (!confirm.isConfirmed) return;
    try {
      await docCreditRequestAPI.updateStatus(selectedRowId, { status: 'W' });
    } catch {
      /* offline */
    }
    setFormData((prev) => ({ ...prev, approvalStatus: 'W' }));
    setAllRows((prev) =>
      prev.map((r) => (r.id === selectedRowId ? { ...r, status: 'W', lock: false, lockBy: '' } : r)),
    );
    Alert.success('สำเร็จ', 'ยกเลิกการ Lock เรียบร้อยแล้ว');
  };

  const handleClose = () => navigate('/sales/installment/dashboard');

  const selectionHint =
    selectedRowId && formData.creditRequestNo
      ? `*** เลขที่ใบคำขอสินเชื่อ ${formData.creditRequestNo}  รหัสลูกค้า : ${formData.customerCode || '-'} : ${formData.customerName || '-'}`
      : '*** เลขที่ใบคำขอสินเชื่อ  รหัสลูกค้า : :';

  return {
    activeTab,
    setActiveTab,
    filters,
    setFilters: setFiltersPatch,
    statusFilter,
    setStatusFilter,
    filteredRows,
    allRows,
    selectedRowId,
    selectRow,
    formData,
    setFormData,
    listLoading,
    searching,
    handleSearch,
    handleSave,
    handleUnlock,
    handleClose,
    handleNew,
    resetForm,
    isTransactionActive,
    editingId,
    setIsTransactionActive,
    modals,
    setModal,
    customerLookupData,
    selectionHint,
    canUnlock: Boolean(allRows.find((r) => r.id === selectedRowId)?.lock),
  };
};
