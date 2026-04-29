import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useStockReceive } from '../hooks/useStockReceive';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { useMotorcycleCategories } from '../../../motorcycles/hooks/useMotorcycles';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';

const currentYear = new Date().getFullYear();

const emptyReceiveForm: StockReceiveFormData = {
  receive_id: '', receive_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0, supplier_id: '', creditor_name: '',
  delivery_no: '', delivery_date: '', warehouse_id: 0,
  invoice_no: '', invoice_date: '', invoice_issuer_name: '',
  condition: 'รถใหม่',
  source_from: 'พร้อมขาย',
  status: 'pending', remark: '',
  created_by: 'ผู้ดูแลระบบ',
  created_date: new Date().toISOString().split('T')[0],
};

const emptyVehicleForm: ReceiveVehicleFormData = {
  chassis_no: '', engine_no: '', license_plate: '', brand: '', model_desc: '', sub_model: '', color: '',
  type_code: '', engine_size: 0, manufacture_year: currentYear, mileage: 0,
  Tax_Expire_Dat: '', location: '',
  sale_price_vat: 0, receive_condition: '', current_status: '', source_from: 'พร้อมขาย', remark: '',
  stock_status: 'In Stock',
  aging_days: 0, created_by: 'ผู้ดูแลระบบ', created_date: new Date().toISOString().split('T')[0],
};

export type ReceiveFormErrors = {
  branch_id?: string;
  receive_date?: string;
  receive_id?: string;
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

  // Logic: Auto Generate Receive ID if empty
  useEffect(() => {
    if (isFormOpen && !editingId && !formData.receive_id) {
      const now = new Date();
      const prefix = 'RCV';
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const random = Math.floor(1000 + Math.random() * 9000); // Simulated sequence
      const newId = `${prefix}-${year}${month}-${random}`;
      setFormData(prev => ({ ...prev, receive_id: newId }));
    }
  }, [isFormOpen, editingId, formData.receive_id]);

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

  useEffect(() => {
    if (!editingVehicleId && formData.source_from) {
      setVehicleForm(prev => ({ ...prev, source_from: formData.source_from }));
    }
  }, [formData.source_from, editingVehicleId]);

  // Logic: "เมื่อกรอกเกรดขาออก เปลี่ยนสถานะออโต้"
  useEffect(() => {
    if (vehicleForm.current_status && vehicleForm.current_status !== '') {
      if (vehicleForm.stock_status !== 'Ready for Sale') {
        setVehicleForm(prev => ({ ...prev, stock_status: 'Ready for Sale' }));
      }
    } else {
      if (vehicleForm.stock_status !== 'In Stock') {
        setVehicleForm(prev => ({ ...prev, stock_status: 'In Stock' }));
      }
    }
  }, [vehicleForm.current_status]);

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

    if (!formData.receive_id.trim()) errors.receive_id = 'กรุณาระบุเลขรับ';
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
      receive_id: item.receive_id, receive_date: item.receive_date,
      branch_id: item.branch_id || 0, supplier_id: item.supplier_id || '',
      creditor_name: item.creditor_name || '', delivery_no: item.delivery_no || '',
      delivery_date: item.delivery_date || '', warehouse_id: item.warehouse_id || 0,
      invoice_no: item.invoice_no ?? '', invoice_date: item.invoice_date ?? '',
      invoice_issuer_name: item.invoice_issuer_name ?? '',
      condition: item.condition,
      source_from: item.source_from || 'พร้อมขาย',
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
      receive_condition: v.receive_condition ?? '',
      current_status: v.current_status ?? '',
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

  const onAddVehicle = () => {
    // 1. Duplicate Chassis Check
    const isDuplicate = vehicleList.some((v, idx) => 
      v.chassis_no === vehicleForm.chassis_no && (editingVehicleId !== null ? idx !== editingVehicleId : true)
    );
    
    if (isDuplicate) {
      void Swal.fire({
        icon: 'error',
        title: 'เลขตัวถังซ้ำ',
        text: `มีเลขตัวถัง ${vehicleForm.chassis_no} อยู่ในรายการแล้ว กรุณาตรวจสอบอีกครั้ง`,
        confirmButtonColor: '#ef4444'
      });
      return;
    }

    // 2. Also check against global database (mock check)
    const existsInDB = items.some(i => i.vehicles.some(v => v.chassis_no === vehicleForm.chassis_no));
    if (existsInDB && !editingId) {
       void Swal.fire({
        icon: 'error',
        title: 'เลขตัวถังมีในระบบแล้ว',
        text: `เลขตัวถัง ${vehicleForm.chassis_no} เคยถูกรับเข้าสต็อกไปแล้ว`,
        confirmButtonColor: '#ef4444'
      });
      return;
    }

    if (editingVehicleId !== null) {
      const newList = [...vehicleList];
      newList[editingVehicleId] = { ...vehicleForm, id: vehicleList[editingVehicleId].id };
      setVehicleList(newList);
      setEditingVehicleId(null);
    } else {
      setVehicleList(prev => [...prev, { ...vehicleForm, id: Date.now() }]);
    }
    setVehicleForm({ ...emptyVehicleForm, created_by: userName, source_from: formData.source_from });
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
        receive_id: formData.receive_id,
        receive_date: formData.receive_date,
        branch_name: branches.find(b => b.id === formData.branch_id)?.branch_name || '',
        condition: formData.condition || 'รถใหม่',
      }));
      exportToExcel(dataToExport, `stock_receive_${formData.receive_id || 'new'}.xlsx`);
    } catch (error) {
      void Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: 'ไม่สามารถส่งออกข้อมูลได้' });
    }
  };

  const filteredItems = items.filter(i => {
    const rId = i.receive_id || '';
    const sId = i.supplier_id || '';
    const cName = i.creditor_name || '';
    const dNo = i.delivery_no || '';
    
    const matchesSearch = rId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dNo.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || i.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Effect: Auto-populate Invoice Issuer when Supplier changes
  useEffect(() => {
    if (formData.supplier_id && formData.creditor_name && !formData.invoice_issuer_name) {
      setFormData(prev => ({ ...prev, invoice_issuer_name: prev.creditor_name }));
    }
  }, [formData.supplier_id, formData.creditor_name]);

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
    validateForm, onAddVehicle
  };
};
