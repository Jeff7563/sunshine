import { useNavigate } from 'react-router-dom';
import { QuotationForm } from '../components/QuotationForm';
import { Alert } from '@/utils/alerts/sweetalert';
import { docQuotationAPI } from '@/regionAPI/doc/doc_quotation';

export default function QuotationPage() {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate('/sales/quotation/dashboard');
  };

  const handleSave = async (formData: any) => {
    const { showSalesConfirmAlert } = await import('@/utils/alerts/salesConfirmAlert');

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
          product_name: `${formData.brand || ''} ${formData.model || ''} ${formData.type || ''} ${formData.color || ''}`.trim() || '-',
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

    if (!result.isConfirmed) return;

    try {
      await docQuotationAPI.create({
        quotation_code: formData.quotation_code ?? '',
        quotation_date: formData.quotation_date ?? new Date().toISOString().split('T')[0] ?? '',
        status: formData.status ?? 'draft',
        branch_code: formData.branch_code ?? undefined,
        branch_name: formData.branch_name ?? undefined,
        salesperson_code: undefined,
        salesperson_name: formData.salesperson_name ?? undefined,
        customer_id: formData.customer_id ?? undefined,
        customer_code: formData.customer_code ?? undefined,
        customer_name: formData.customer_name ?? undefined,
        customer_address: formData.customer_address ?? undefined,
        tax_id: formData.tax_id ?? undefined,
        goods_value: Number(formData.goods_value ?? 0),
        vat_amount: Number(formData.vat_amount ?? 0),
        grand_total: Number(formData.grand_total ?? 0),
        items: [{
          line_no: 1,
          product_type: formData.product_type ?? formData.products?.[0]?.product_type ?? '',
          vehicle_id: undefined,
          stock_balance_id: undefined,
          condition_id: undefined,
          quantity: Number(formData.quantity ?? 1),
          unit_price: Number(formData.unit_price ?? 0),
          total_price: Number(formData.total_price ?? 0),
        }],
        actor: '',
      });

      Alert.success('สำเร็จ', 'บันทึกใบเสนอราคาเรียบร้อย');
      handleClose();
    } catch (err) {
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกใบเสนอราคาได้ กรุณาลองใหม่');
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
