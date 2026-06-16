import { useState } from 'react';
import { DepositReceipt, MOCK_DEPOSIT_RECEIPT } from '../mocks/deposit-receipt.mock';
import { Alert } from '@/utils/sweetalert';
import { useNavigate } from 'react-router-dom';

export function useDepositReceiptForm() {
  const navigate = useNavigate();
  const [data, setData] = useState<DepositReceipt>({ ...MOCK_DEPOSIT_RECEIPT });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [activeTab, setActiveTab] = useState<'reference_and_customer' | 'deposit_type' | 'tax_and_amount'>('reference_and_customer');

  const setField = (field: keyof DepositReceipt, value: any) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const handleTaxSystemChange = (system: 'vat' | 'no_vat') => {
    setField('tax_system', system);
    if (system === 'no_vat') {
      setField('tax_rate', 0);
      setField('vat_amount', 0);
      setField('total_amount', data.amount_before_tax);
    } else {
      setField('tax_rate', 7);
      const vat = (data.amount_before_tax * 7) / 100;
      setField('vat_amount', vat);
      setField('total_amount', data.amount_before_tax + vat);
    }
  };

  const handleAmountBeforeTaxChange = (amount: number) => {
    setField('amount_before_tax', amount);
    if (data.tax_system === 'vat') {
      const vat = (amount * data.tax_rate) / 100;
      setField('vat_amount', vat);
      setField('total_amount', amount + vat);
    } else {
      setField('total_amount', amount);
    }
  };

  const resetForm = () => {
    setData({ ...MOCK_DEPOSIT_RECEIPT });
    setEditingId(null);
    setIsTransactionActive(false);
  };

  const handleNew = () => {
    const startNew = () => {
      resetForm();
      // Generate a mock ID for demo
      setData(prev => ({ ...prev, deposit_doc_no: `DP-${Date.now().toString().slice(-6)}` }));
      setActiveTab('reference_and_customer');
      setIsTransactionActive(true);
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด', 'warning')
        .then((r) => {
          if (r.isConfirmed) {
            resetForm();
            setActiveTab('reference_and_customer');
          }
        });
      return;
    }

    startNew();
  };

  const handleSave = () => {
    if (!data.branch_code) {
      Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุสาขา');
      return;
    }
    if (!data.customer_code) {
      Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุลูกค้ารับเงินมัดจำ');
      return;
    }

    Alert.success('สำเร็จ', 'บันทึกข้อมูลรับเงินมัดจำเรียบร้อยแล้ว');
    resetForm();
    navigate('/sales/booking/history');
  };

  return {
    data,
    setField,
    handleTaxSystemChange,
    handleAmountBeforeTaxChange,
    editingId,
    isTransactionActive,
    setIsTransactionActive,
    activeTab,
    setActiveTab,
    resetForm,
    handleNew,
    handleSave,
  };
}
