import React from 'react';
import { useNavigate } from 'react-router-dom';
import { QuotationForm } from '../components/QuotationForm';

export default function QuotationPage() {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate('/sales/quotation/dashboard');
  };

  const handleSave = async (formData: any) => {
    const { showSalesConfirmAlert } = await import('@/utils/salesConfirmAlert.tsx');

    const headerFields = [
      { label: 'สาขา', value: formData.branch_name || '-' },
      { label: 'วันที่เสนอราคา', value: formData.quotation_date || '-' },
      { label: 'พนักงานขาย', value: formData.salesperson_name || '-' },
      { label: 'ชื่อ-นามสกุลลูกค้า', value: formData.customer_name || '-' },
      { label: 'เลขประจำตัวผู้เสียภาษี', value: formData.tax_id || '-' }
    ];

    const tables = [
      {
        title: 'รายการสินค้า',
        columns: [
          { header: 'รายการสินค้า', accessor: 'product_name' },
          { header: 'จำนวน', accessor: 'quantity', align: 'right' as const },
          { header: 'ราคา/หน่วย', accessor: 'unit_price', align: 'right' as const },
          { header: 'จำนวนเงิน', accessor: 'total_price', align: 'right' as const }
        ],
        data: [{
          product_name: `${formData.brand || ''} ${formData.model || ''} ${formData.type || ''} ${formData.color || ''}`.trim(),
          quantity: formData.quantity,
          unit_price: (formData.unit_price || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 }),
          total_price: (formData.total_price || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })
        }]
      }
    ];

    const summaryItems = [
      { label: 'มูลค่าสินค้า', value: formData.goods_value },
      { label: 'ภาษีมูลค่าเพิ่ม (7%)', value: formData.vat_amount },
      { label: 'ยอดรวมทั้งสิ้น', value: formData.grand_total, isTotal: true, colorClass: 'text-primary-600' }
    ];

    const result = await showSalesConfirmAlert({
      title: 'ยืนยันบันทึกใบเสนอราคา',
      headerTitle: 'ข้อมูลใบเสนอราคา',
      headerFields,
      tables,
      summaryItems,
      note: 'กรุณาตรวจสอบความถูกต้องของข้อมูลใบเสนอราคาและยอดรวมก่อนยืนยันบันทึก'
    });

    if (result.isConfirmed) {
      const { Alert } = await import('@/utils/sweetalert');
      Alert.success('สำเร็จ', 'บันทึกใบเสนอราคาเรียบร้อย');
      handleClose();
    }
  };

  return (
    <div className="w-full">
      <QuotationForm 
        item={undefined} 
        onClose={handleClose} 
        onSave={handleSave}
      />
    </div>
  );
}
