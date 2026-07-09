import { useNavigate } from 'react-router-dom';
import { PurchaseRequestForm, type PurchaseRequestFormData } from '../components/PurchaseRequestForm';
import { Alert } from '@/utils/alerts/sweetalert';
import { docPurchaseRequestAPI } from '@/regionAPI/doc/doc_purchase_request';

export default function PurchaseRequestPage() {
  const navigate = useNavigate();

  const handleClose = () => navigate('/sales/quotation/dashboard');

  const handleSave = async (formData: PurchaseRequestFormData) => {
    const { showSalesConfirmAlert } = await import('@/utils/alerts/salesConfirmAlert');

    const result = await showSalesConfirmAlert({
      title: 'ยืนยันบันทึกใบคำขอซื้อ',
      headerTitle: 'ข้อมูลใบคำขอซื้อ',
      headerFields: [
        { label: 'สาขา', value: formData.branch_name || '-' },
        { label: 'วันที่', value: formData.request_date || '-' },
        { label: 'พนักงานขาย', value: formData.salesperson_name || '-' },
        { label: 'ชื่อลูกค้า', value: formData.customer_name || '-' },
        { label: 'เลขประจำตัวผู้เสียภาษี', value: formData.tax_id || '-' },
        { label: 'อ้างอิงใบเสนอราคา', value: formData.quotation_code || '-' },
      ],
      tables: [{
        title: 'รายการสินค้า',
        columns: [
          { header: 'รายการสินค้า', accessor: 'product_name' },
          { header: 'จำนวน', accessor: 'quantity', align: 'right' as const },
          { header: 'ราคา/หน่วย', accessor: 'unit_price', align: 'right' as const },
          { header: 'จำนวนเงิน', accessor: 'total_price', align: 'right' as const },
        ],
        data: [{
          product_name: `${formData.brand} ${formData.model} ${formData.type} ${formData.color}`.trim() || '-',
          quantity: formData.quantity,
          unit_price: (formData.unit_price || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 }),
          total_price: (formData.total_price || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 }),
        }],
      }],
      summaryItems: [
        { label: 'มูลค่าสินค้า', value: formData.goods_value },
        { label: 'ภาษีมูลค่าเพิ่ม (7%)', value: formData.vat_amount },
        { label: 'ยอดรวมทั้งสิ้น', value: formData.grand_total, isTotal: true, colorClass: 'text-primary-600' },
      ],
      note: 'กรุณาตรวจสอบความถูกต้องของข้อมูลใบคำขอซื้อก่อนยืนยันบันทึก',
    });

    if (!result.isConfirmed) return;

    try {
      await docPurchaseRequestAPI.create({
        request_code: formData.request_code,
        request_date: formData.request_date,
        status: formData.status,
        branch_name: formData.branch_name || undefined,
        salesperson_name: formData.salesperson_name || undefined,
        customer_id: formData.customer_id ?? undefined,
        customer_code: formData.customer_code || undefined,
        customer_name: formData.customer_name || undefined,
        customer_address: formData.customer_address || undefined,
        tax_id: formData.tax_id || undefined,
        quotation_id: formData.quotation_id ?? undefined,
        quotation_code: formData.quotation_code || undefined,
        goods_value: Number(formData.goods_value),
        vat_amount: Number(formData.vat_amount),
        grand_total: Number(formData.grand_total),
        remark: formData.remark || undefined,
        items: [{
          line_no: 1,
          product_type: formData.product_type,
          quantity: Number(formData.quantity),
          unit_price: Number(formData.unit_price),
          total_price: Number(formData.total_price),
        }],
        actor: '',
      });
      Alert.success('สำเร็จ', 'บันทึกใบคำขอซื้อเรียบร้อย');
      handleClose();
    } catch {
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกใบคำขอซื้อได้ กรุณาลองใหม่');
    }
  };

  return (
    <div className="w-full">
      <PurchaseRequestForm onClose={handleClose} onSave={handleSave} />
    </div>
  );
}
