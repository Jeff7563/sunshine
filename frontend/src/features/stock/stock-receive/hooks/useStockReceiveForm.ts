import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useStockReceive } from '../hooks/useStockReceive';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { useMotorcycleCategories } from '../../../motorcycles/hooks/useMotorcycles';
import { useAuth } from '../../../auth/hooks/useAuth';
import type { StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';

const currentYear = new Date().getFullYear();

const emptyReceiveForm: StockReceiveFormData = {
  receive_code: '', receive_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0, creditor_code: '', creditor_name: '',
  delivery_no: '', delivery_date: '', warehouse_id: 0,
  invoice_no: '', invoice_date: '', invoice_issuer_name: '',
  condition: 'รถใหม่',
  status: 'pending', remark: '',
  created_by: 'ผู้ดูแลระบบ',
  created_date: new Date().toISOString().split('T')[0],
};

const emptyVehicleForm: ReceiveVehicleFormData = {
  chassis_no: '', engine_no: '', license_plate: '', brand: '', model: '', sub_model: '', color: '',
  type_code: '', cc: 0, year: currentYear, mileage: 0,
  tax_expire_date: '', storage_location: '',
  sell_price_vat: 0, inbound_grade: '', outbound_grade: '', source_from: 'พร้อมขาย', remark: '',
  stock_status: 'In Stock',
  aging_days: 0, created_by: 'ผู้ดูแลระบบ', created_date: new Date().toISOString().split('T')[0],
};

export type ReceiveFormErrors = {
  branch_id?: string;
  receive_date?: string;
  receive_code?: string;
};

export const useStockReceiveForm = () => {
  const { items, addItem, updateItem, deleteItem, requestCancel } = useStockReceive();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const { brands, models, colors } = useMotorcycleCategories();
  const { account } = useAuth();
  
  const userName = account 
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'ไม่ระบุ'
    : 'ไม่ระบุ';

  // === State ===
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'receive' | 'vehicles'>('receive');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedReceiveId, setSelectedReceiveId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'received' | 'pending' | 'cancelled'>('all');
  const [receiveErrors, setReceiveErrors] = useState<ReceiveFormErrors>({});

  // Lookup Modals State
  const [modals, setModals] = useState({
    branch: false,
    warehouse: false,
    creditor: false,
    brand: false,
    model: false,
    color: false,
    storage: false,
  });

  const setModalOpen = (key: keyof typeof modals, isOpen: boolean) => {
    setModals(prev => ({ ...prev, [key]: isOpen }));
  };

  // Form State
  const [formData, setFormData] = useState<StockReceiveFormData>(() => ({ ...emptyReceiveForm, created_by: userName }));
  const [vehicleList, setVehicleList] = useState<ReceiveVehicleItem[]>([]);
  const [vehicleForm, setVehicleForm] = useState<ReceiveVehicleFormData>(() => ({ ...emptyVehicleForm, created_by: userName }));
  const [editingVehicleId, setEditingVehicleId] = useState<number | null>(null);

  // === Effects ===
  useEffect(() => {
    if (userName !== 'ไม่ระบุ' && !editingId) {
      setFormData(p => (['ไม่ระบุ', 'ผู้ดูแลระบบ'].includes(p.created_by ?? '') ? { ...p, created_by: userName } : p));
      setVehicleForm(p => (['ไม่ระบุ', 'ผู้ดูแลระบบ'].includes(p.created_by ?? '') ? { ...p, created_by: userName } : p));
    }
  }, [userName, editingId]);

  useEffect(() => {
    if (formData.receive_date) {
      const receiveDate = new Date(formData.receive_date);
      if (isNaN(receiveDate.getTime())) return;
      const today = new Date();
      receiveDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);
      const diffDays = Math.max(0, Math.floor((today.getTime() - receiveDate.getTime()) / (1000 * 60 * 60 * 24)));
      if (vehicleForm.aging_days !== diffDays) {
        setVehicleForm(prev => ({ ...prev, aging_days: diffDays }));
      }
    }
  }, [formData.receive_date, vehicleForm.aging_days]);

  // Logic: "เมื่อกรอกเกรดขาออก เปลี่ยนสถานะออโต้" (When outbound grade is filled, set status to Ready for Sale)
  useEffect(() => {
    if (vehicleForm.outbound_grade && vehicleForm.outbound_grade !== '') {
      if (vehicleForm.stock_status !== 'Ready for Sale') {
        setVehicleForm(prev => ({ ...prev, stock_status: 'Ready for Sale' }));
      }
    } else {
      if (vehicleForm.stock_status !== 'In Stock') {
        setVehicleForm(prev => ({ ...prev, stock_status: 'In Stock' }));
      }
    }
  }, [vehicleForm.outbound_grade]);

  // === Handlers ===
  const validateForm = () => {
    const errors: ReceiveFormErrors = {};
    if (!formData.branch_id) errors.branch_id = 'กรุณาเลือกสาขาที่รับสินค้า';
    
    if (!formData.receive_date) {
      errors.receive_date = 'กรุณาระบุวันรับ';
    } else {
      // Validation: Check not backdated more than 3 days
      const receiveDate = new Date(formData.receive_date);
      receiveDate.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const diffTime = today.getTime() - receiveDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 3) {
        errors.receive_date = 'ไม่อนุญาตให้รับรถย้อนหลังเกิน 3 วัน';
      }
      if (diffTime < 0) {
        errors.receive_date = 'ไม่อนุญาตให้บันทึกรับรถล่วงหน้า';
      }
    }

    if (!formData.receive_code.trim()) errors.receive_code = 'กรุณาระบุเลขรับ';
    setReceiveErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({ ...emptyReceiveForm, created_by: userName });
    setVehicleList([]);
    setVehicleForm({ ...emptyVehicleForm, created_by: userName });
    setEditingId(null);
    setEditingVehicleId(null);
    setReceiveErrors({});
    setStatusFilter('all');
  };

  const handleEdit = (item: any) => {
    setSelectedReceiveId(item.id);
    setEditingId(item.id);
    setFormData({
      receive_code: item.receive_code, receive_date: item.receive_date,
      branch_id: item.branch_id, creditor_code: item.creditor_code,
      creditor_name: item.creditor_name, delivery_no: item.delivery_no,
      delivery_date: item.delivery_date, warehouse_id: item.warehouse_id,
      invoice_no: item.invoice_no ?? '', invoice_date: item.invoice_date ?? '',
      invoice_issuer_name: item.invoice_issuer_name ?? '',
      condition: item.condition,
      status: item.status, remark: item.remark ?? '',
      created_by: item.created_by ?? 'ไม่ระบุ',
      created_date: item.created_date ?? item.receive_date,
    });
    setVehicleList([...item.vehicles]);
    setReceiveErrors({});
    setIsFormOpen(true);
    setActiveTab('receive');
    setTimeout(() => document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณต้องการลบใบรับรถนี้หรือไม่?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ff6200',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ใช่, ลบเลย',
      cancelButtonText: 'ยกเลิก',
    });
    if (result.isConfirmed) deleteItem(id);
  };

  const handleCancelRequest = (id: number, reason: string) => {
    requestCancel(id, reason);
  };

  const handleSave = () => {
    if (!validateForm()) {
      setActiveTab('receive');
      void Swal.fire({ icon: 'warning', title: 'ข้อมูลยังไม่ครบ', text: 'กรุณากรอกข้อมูลที่มีเครื่องหมาย * ให้ครบก่อนบันทึก', confirmButtonColor: '#ff6200' });
      return;
    }
    if (vehicleList.length === 0) {
      setActiveTab('vehicles');
      void Swal.fire({ icon: 'warning', title: 'ยังไม่มีรายการเลขถัง', text: 'กรุณาเพิ่มรายการเลขถังอย่างน้อย 1 รายการ', confirmButtonColor: '#ff6200' });
      return;
    }

    const vehicleData: ReceiveVehicleFormData[] = vehicleList.map(v => ({
      ...v,
      license_plate: v.license_plate ?? '',
      sub_model: v.sub_model ?? '',
      type_code: v.type_code ?? '',
      tax_expire_date: v.tax_expire_date ?? '',
      inbound_grade: v.inbound_grade ?? '',
      outbound_grade: v.outbound_grade ?? '',
      source_from: v.source_from ?? '',
      remark: v.remark ?? '',
      aging_days: v.aging_days ?? 0,
      created_by: v.created_by ?? formData.created_by,
      created_date: v.created_date ?? formData.created_date,
    }));

    if (editingId) updateItem(editingId, formData, vehicleData);
    else addItem(formData, vehicleData);
    
    resetForm();
    setIsFormOpen(false);
  };

  const handleImportExcel = (importedItems: any[]) => {
    if (importedItems.length === 0) return;
    setVehicleList(prev => [...prev, ...importedItems]);
    void Swal.fire({ icon: 'success', title: 'นำเข้าข้อมูลสำเร็จ', text: `นำเข้าข้อมูลรถจำนวน ${importedItems.length} รายการเรียบร้อยแล้ว`, timer: 1500, showConfirmButton: false });
    setActiveTab('vehicles');
  };

  const handleExportExcel = async () => {
    if (vehicleList.length === 0) {
      void Swal.fire({ icon: 'info', title: 'ไม่มีข้อมูล', text: 'กรุณาเพิ่มรายการชุดข้อมูลก่อนทำการส่งออก' });
      return;
    }
    try {
      const { exportToExcel } = await import('../../utils/excelUtils');
      const dataToExport = vehicleList.map(v => ({
        ...v,
        receive_code: formData.receive_code,
        receive_date: formData.receive_date,
        branch_name: branches.find(b => b.id === formData.branch_id)?.branch_name || '',
        condition: formData.condition || 'รถใหม่',
      }));
      exportToExcel(dataToExport, `stock_receive_${formData.receive_code || 'new'}.xlsx`);
    } catch (error) {
      void Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: 'ไม่สามารถส่งออกข้อมูลได้' });
    }
  };

  const filteredItems = items.filter(i => {
    const matchesSearch = i.receive_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.creditor_code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.creditor_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.delivery_no || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || i.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return {
    // Data
    items: items || [], 
    filteredItems: filteredItems || [],
    branches: branches || [], 
    warehouses: warehouses || [], 
    brands: brands || [], 
    models: models || [], 
    colors: colors || [], 
    userName,
    // UI State
    searchTerm, setSearchTerm, activeTab, setActiveTab, editingId,
    selectedReceiveId, setSelectedReceiveId, isFormOpen, setIsFormOpen,
    statusFilter, setStatusFilter,
    modals, setModalOpen,
    // Form State
    formData, setFormData, vehicleList, setVehicleList,
    vehicleForm, setVehicleForm, editingVehicleId, setEditingVehicleId,
    receiveErrors, setReceiveErrors,
    // Handlers
    resetForm, handleEdit, handleDelete, handleCancelRequest, handleSave, handleImportExcel, handleExportExcel,
    validateForm
  };
};
