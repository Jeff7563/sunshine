import { useState } from 'react';
import type { SalesBookingFormData, SalesAccessoryItem } from '../../types';
import { emptyForm, emptyAccessory, type CustomerDetailMockup, emptyCustomerDetailMockup } from '../mocks/booking.mock';
import { generateMockBookingCode } from '../hooks/useBookingHelpers';

export function useSalesBookingForm(
  items: any[],
  addItem: (data: any) => void,
  updateItem: (id: number, data: any) => void,
  deleteItem: (id: number) => void,
  completeItem: (id: number) => void,
  fireOnTop: (title: string, text: string, icon: 'warning'|'success') => void,
  swalFire: any,
  setViewMode: (mode: 'dashboard'|'booking_form') => void,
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
    const reset = () => {
      const nextBookingCode = generateMockBookingCode(items.map((item) => item.booking_code));
      resetForm();
      setFormData((prev) => ({ ...prev, booking_code: nextBookingCode }));
      setViewMode('booking_form');
      setActiveTab('booker_details');
      setIsTransactionActive(true);
    };
    if (isTransactionActive || editingId) {
      swalFire({
        title: 'ยกเลิกรายการ?',
        text: 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'ยืนยัน',
        cancelButtonText: 'ยกเลิก',
      }).then((r: any) => { 
        if (r.isConfirmed) {
          resetForm();
          setIsTransactionActive(false);
          setViewMode('dashboard');
        } 
      });
      return;
    }
    reset();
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
    setViewMode('booking_form');
  };

  const handleSubmit = () => {
    if (!formData.booking_code || !formData.booking_date || !formData.branch_id) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลสาขา วันที่ และเลขใบจอง', 'warning'); return;
    }
    if (!formData.first_name || !formData.last_name) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลลูกค้า', 'warning'); return;
    }
    if (editingId) {
      updateItem(editingId, formData);
      fireOnTop('สำเร็จ', 'แก้ไขใบจองเรียบร้อย', 'success');
    } else {
      addItem(formData);
      fireOnTop('สำเร็จ', 'บันทึกใบจองเรียบร้อย', 'success');
    }
    setIsTransactionActive(false);
    setViewMode('dashboard');
  };

  const handleDelete = async (id: number) => {
    const r = await swalFire({
      title: 'ยืนยันการลบ', text: 'ต้องการลบใบจองนี้ใช่หรือไม่?', icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ลบข้อมูล', cancelButtonText: 'ไม่',
    });
    if (r.isConfirmed) { deleteItem(id); swalFire('ลบแล้ว', '', 'success'); }
  };

  const handleComplete = async (id: number) => {
    const r = await swalFire({
      title: 'ยืนยันการปิดใบจอง', text: 'ต้องการปิดใบจองนี้หรือไม่?', icon: 'question',
      showCancelButton: true, confirmButtonColor: '#10b981', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ปิดใบจอง', cancelButtonText: 'ยกเลิก',
    });
    if (r.isConfirmed) { completeItem(id); swalFire('สำเร็จ', 'ปิดใบจองเรียบร้อย', 'success'); }
  };

  const addAccessory = (source: 'internal' | 'external') => {
    if (!newAcc.code || !newAcc.name) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกรหัสและชื่ออุปกรณ์', 'warning');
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
