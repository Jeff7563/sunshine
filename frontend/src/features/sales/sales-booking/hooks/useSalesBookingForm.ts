import { useState } from 'react';
import type { SalesBookingFormData, SalesAccessoryItem } from '../../types';
import { emptyForm, emptyAccessory, type CustomerDetailMockup, emptyCustomerDetailMockup } from '../mocks/booking.mock';
import { Alert } from '@/utils/sweetalert';
import { generateMockBookingCode } from '../hooks/useBookingHelpers';

export function useSalesBookingForm(
  items: any[],
  addItem: (data: any) => void,
  updateItem: (id: number, data: any) => void,
  deleteItem: (id: number) => void,
  completeItem: (id: number) => void,
  setActiveTab: (tab: 'booker_details'|'accessories'|'vehicle_details') => void
) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [formData, setFormData] = useState<SalesBookingFormData>({ ...emptyForm });
  const [newAcc, setNewAcc] = useState<Omit<SalesAccessoryItem, 'id'>>({ ...emptyAccessory });
  
  const [customerDetailOpen, setCustomerDetailOpen] = useState(false);
  const [customerDetail, setCustomerDetail] = useState<CustomerDetailMockup>({ ...emptyCustomerDetailMockup });

  // Modal states
  const [modals, setModals] = useState<Record<string, boolean>>({
    branch: false, customer: false, quotation: false, creditApproval: false,
    prefix: false, booker: false, salesperson: false, productType: false, vehicleStatus: false, vehicleModel: false,
    vehicleBrand: false, warehouse: false, size: false, vehicleStyle: false, color: false,
    variant: false, po: false, external_work: false,
  });

  const setModal = (key: string, val: boolean) => {
    setModals((p) => ({ ...p, [key]: val }));
  };

  const set = (patch: Partial<SalesBookingFormData>) =>
    setFormData((p) => ({ ...p, ...patch }));

  // ── Computed Totals ──────────────────────────────────────────────────────────
  const vehicleNet = formData.vehicle_price - formData.vehicle_discount;
  const accessoryTotal = formData.accessories.reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount), 0,
  );
  
  const giftTotal = formData.accessories
    .filter(a => a.is_gift === 'Y')
    .reduce((s, a) => s + (a.unit_price * a.quantity - a.discount), 0);

  const nonGiftTotal = formData.accessories
    .filter(a => a.is_gift !== 'Y')
    .reduce((s, a) => s + (a.unit_price * a.quantity - a.discount), 0);

  const giftVat = giftTotal * (formData.tax_rate / 100);
  const paidOnBehalf = nonGiftTotal; 
  const totalWithGift = giftTotal + nonGiftTotal;
  const grandTotal = vehicleNet + accessoryTotal;

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const resetForm = () => {
    setFormData({ ...emptyForm });
    setNewAcc({ ...emptyAccessory });
    setEditingId(null);
    setIsTransactionActive(false);
  };

  const openCustomerDetailPopup = () => {
    setCustomerDetail((prev) => ({
      ...prev,
      firstName: formData.first_name ?? '',
      lastName: formData.last_name ?? '',
    }));
    setCustomerDetailOpen(true);
  };

  const handleNew = (isQuickAction = false) => {
    const startNew = () => {
      const nextBookingCode = generateMockBookingCode(items.map((item) => item.booking_code));
      resetForm();
      setFormData((prev) => ({ ...prev, booking_code: nextBookingCode }));
      setActiveTab('booker_details');
      setIsTransactionActive(true);
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((r: any) => { 
        if (r.isConfirmed) {
          resetForm();
          setIsTransactionActive(false);
          setActiveTab('booker_details');
        } 
      });
      return;
    }

    if (isQuickAction) {
      startNew();
      return;
    }

    startNew();
  };

  const openEdit = (id: number) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    setEditingId(id);
    setIsTransactionActive(true);
    
    // exclude id, status from formData if needed, or just copy all
    const { id: _id, status, ...rest } = item;
    setFormData(rest);
    
    setActiveTab('booker_details');
  };

  const handleSubmit = async () => {
    if (!formData.booking_code || !formData.booking_date || !formData.branch_id) {
      Alert.error('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลสาขา วันที่ และเลขใบจอง'); return;
    }
    if (!formData.first_name || !formData.last_name) {
      Alert.error('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลลูกค้า'); return;
    }

    const { showSalesConfirmAlert } = await import('@/utils/salesConfirmAlert.tsx');

    const headerFields = [
      { label: 'เลขใบจอง / วันที่', value: `${formData.booking_code || '-'} (${formData.booking_date || '-'})` },
      { label: 'รหัสสาขาที่รับจอง', value: String(formData.branch_id) },
      { label: 'ชื่อลูกค้า', value: `${formData.prefix || ''}${formData.first_name || ''} ${formData.last_name || ''}` },
      { label: 'เบอร์โทร', value: formData.phone || '-' },
      { label: 'ประเภทการขาย', value: formData.sale_type || '-' },
      { label: 'เซลส์', value: formData.salesperson_code || '-' },
      { label: 'หมายเหตุ', value: formData.remark || '-', fullWidth: true }
    ];

    const vehicleTable = {
      title: 'ข้อมูลรถที่จอง',
      columns: [
        { header: 'รุ่น', accessor: 'model', align: 'left' as const },
        { header: 'สี', accessor: 'color', align: 'left' as const },
        { header: 'ราคารถ', accessor: 'price', align: 'right' as const }
      ],
      data: [{ 
        model: formData.vehicle_model || '-', 
        color: formData.vehicle_color || '-', 
        price: (formData.vehicle_price || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 }) 
      }]
    };

    const accessoriesTable = formData.accessories && formData.accessories.length > 0 ? {
      title: 'ของแถม / อุปกรณ์ตกแต่ง',
      columns: [
        { header: 'รายการ', accessor: 'name', align: 'left' as const },
        { header: 'จำนวน', accessor: 'qty', align: 'center' as const },
        { header: 'ราคา', accessor: 'price', align: 'right' as const }
      ],
      data: formData.accessories.map(a => ({ 
        name: a.name || '-', 
        qty: a.qty || 1, 
        price: (a.price || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 }) 
      }))
    } : null;

    const tables = accessoriesTable ? [vehicleTable, accessoriesTable] : [vehicleTable];

    const summaryItems = [
      { label: 'ราคารถสุทธิ:', value: vehicleNet },
      { label: 'รวมราคาของแถม:', value: giftTotal },
      { label: 'ยอดรวมสุทธิ (ราคารถสุทธิ + ของแถมที่ชำระเงิน):', value: totalWithGift, isTotal: true, colorClass: 'text-primary-600' }
    ];

    const result = await showSalesConfirmAlert({
      headerTitle: 'ยืนยันบันทึกใบจอง',
      headerFields,
      tables,
      summaryItems,
      note: 'กรุณาตรวจสอบชื่อลูกค้า รุ่นรถ และยอดรวมสุทธิให้ถูกต้องก่อนยืนยันการทำรายการ'
    });

    if (!result.isConfirmed) return;

    if (editingId) {
      updateItem(editingId, formData);
      Alert.success('สำเร็จ', 'แก้ไขใบจองเรียบร้อย');
    } else {
      addItem(formData);
      Alert.success('สำเร็จ', 'บันทึกใบจองเรียบร้อย');
    }
    setIsTransactionActive(false);
  };

  const handleDelete = async (id: number) => {
    const r = await Alert.confirm('ยืนยันการลบ', 'ต้องการลบใบจองนี้ใช่หรือไม่?');
    if (r.isConfirmed) { deleteItem(id); Alert.success('ลบแล้ว', 'ลบใบจองเรียบร้อย'); }
  };

  const handleComplete = async (id: number) => {
    const r = await Alert.confirm('ยืนยันการปิดใบจอง', 'ต้องการปิดใบจองนี้หรือไม่?');
    if (r.isConfirmed) { completeItem(id); Alert.success('สำเร็จ', 'ปิดใบจองเรียบร้อย'); }
  };

  const addAccessory = (source: 'internal' | 'external') => {
    if (!newAcc.code || !newAcc.name) {
      Alert.error('ข้อมูลไม่ครบ', 'กรุณากรอกรหัสและชื่ออุปกรณ์');
      return false;
    }
    setFormData((p) => ({ ...p, accessories: [...p.accessories, { ...newAcc, id: Date.now(), source }] }));
    setNewAcc({ ...emptyAccessory });
    return true;
  };

  const removeAccessory = (id: number) =>
    setFormData((p) => ({ ...p, accessories: p.accessories.filter((a) => a.id !== id) }));

  return {
    editingId, isTransactionActive, setIsTransactionActive, formData, newAcc, modals,
    customerDetailOpen, customerDetail,
    vehicleNet, accessoryTotal, giftTotal, nonGiftTotal, giftVat, paidOnBehalf, totalWithGift, grandTotal,
    set, setModal, setNewAcc, setCustomerDetailOpen, setCustomerDetail,
    resetForm, openCustomerDetailPopup, handleNew, openEdit, handleSubmit, handleDelete, handleComplete,
    addAccessory, removeAccessory
  };
}
