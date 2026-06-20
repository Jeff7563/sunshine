import { useState } from 'react';
import { SalesInstallmentCreditRequestFormData, createEmptySalesInstallmentCreditRequestForm } from '../type';
import { Alert } from '@/utils/sweetalert';
import { useNavigate } from 'react-router-dom';
import type { TabKey } from '../components/CreditApprovalTabs/types';

export const useCreditApprovalForm = () => {
  const navigate = useNavigate();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('occupation');
  
  const [formData, setFormData] = useState<SalesInstallmentCreditRequestFormData>(
    createEmptySalesInstallmentCreditRequestForm()
  );

  const setField = <K extends keyof SalesInstallmentCreditRequestFormData>(
    key: K, value: SalesInstallmentCreditRequestFormData[K]
  ) => setFormData((prev) => ({ ...prev, [key]: value }));

  const resetForm = () => {
    setFormData(createEmptySalesInstallmentCreditRequestForm());
    setEditingId(null);
    setIsTransactionActive(false);
  };

  const handleNew = () => {
    const startNew = () => {
      resetForm();
      setActiveTab('occupation');
      setIsTransactionActive(true);
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด', 'warning')
        .then((r) => {
          if (r.isConfirmed) {
            resetForm();
            setActiveTab('occupation');
          }
        });
      return;
    }
    
    startNew();
  };

  const handleSave = async () => {
    if (!formData.customerCode && !formData.customerId) {
      Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุรหัสลูกค้า');
      return;
    }

    const { showSalesConfirmAlert } = await import('@/utils/salesConfirmAlert.tsx');

    const headerFields = [
      { label: 'สาขา', value: formData.branchName || formData.branchCode || '-' },
      { label: 'เลขที่อนุมัติ', value: formData.creditApprovalNo || '-' },
      { label: 'ชื่อ-นามสกุลลูกค้า', value: formData.firstName ? `${formData.firstName} ${formData.lastName}` : formData.customerName || '-' },
      { label: 'พนักงานผู้พิจารณา', value: formData.creditApproverName || formData.creditApproverId || '-' },
      { label: 'สถานะอนุมัติ', value: formData.approvalStatus === 'W' ? 'รออนุมัติ' : formData.approvalStatus === 'P' ? 'อนุมัติ' : formData.approvalStatus === 'R' ? 'ไม่อนุมัติ' : formData.approvalStatus === 'C' ? 'ยกเลิก' : '-' },
    ];

    const summaryItems = [
      { label: 'ยอดจัดไฟแนนซ์ (รวมภาษี)', value: Number(formData.principalWithVat || 0) },
      { label: 'คะแนนเครดิต (Credit Score)', value: Number(formData.creditScore || 0) },
      { label: 'ยอดรวมสัญญาเช่าซื้อ', value: Number(formData.contractTotal || 0), isTotal: true, colorClass: 'text-purple-600' }
    ];

    const result = await showSalesConfirmAlert({
      title: 'ยืนยันบันทึกผลการพิจารณาสินเชื่อ',
      headerTitle: 'ข้อมูลการพิจารณาสินเชื่อ',
      headerFields,
      summaryItems,
      note: 'กรุณาตรวจสอบความถูกต้องของผลการพิจารณาและข้อมูลโครงสร้างสินเชื่อก่อนยืนยันบันทึก'
    });

    if (result.isConfirmed) {
      Alert.success('สำเร็จ', 'บันทึกผลการพิจารณาสินเชื่อเรียบร้อยแล้ว');
      resetForm();
      navigate('/sales/installment/dashboard');
    }
  };

  return {
    activeTab, setActiveTab,
    formData, setField, setFormData,
    editingId, isTransactionActive, setIsTransactionActive, resetForm, handleNew, handleSave
  };
};
