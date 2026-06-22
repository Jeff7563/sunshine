import { useState, useEffect, useRef } from 'react';
import { Alert } from '@/utils/sweetalert';
import Swal from 'sweetalert2';
import { useStockReceive } from '../hooks/useStockReceive';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/features/parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import { useSetupProduct } from '@/features/parameters/setup-product';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { trackChanges, createAuditEntry } from '@/features/stock/utils/auditLogger';
import { showVehicleConfirmAlert, ConfirmHeaderField } from '@/utils/vehicleConfirmAlert.tsx';
import type { StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem, StockReceiveItem } from '../types';
import { type ImportedFileInfo } from '../components/ReceiveTabContent';
import { DateFilterValue } from '@/components/data-display';
import { useOgBranch } from '@/regionAPI/og/og_branch/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/hook';

const currentYear = new Date().getFullYear();

const emptyReceiveForm: StockReceiveFormData = {
  receive_id: '', receive_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0, supplier_id: '', creditor_name: '',
  delivery_no: '', delivery_date: '', warehouse_id: 0,
  invoice_no: '', invoice_date: '', invoice_issuer_name: '',
  condition: 'รถใหม่',
  source_from: '',
  status: 'pending', remark: '',
  created_by: 'ผู้ดูแลระบบ',
  created_date: new Date().toISOString().split('T')[0],
};

const emptyVehicleForm: ReceiveVehicleFormData = {
  chassis_no: '', engine_no: '', license_plate: '', brand: '', model_desc: '', sub_model: '', color: '',
  type_code: '', engine_size: 0, manufacture_year: currentYear, mileage: 0,
  Tax_Expire_Dat: '', location: '',
  sale_price_vat: 0, receive_condition: '', current_status: '', source_from: '', remark: '',
  stock_status: 'พร้อมขาย',
  aging_days: 0, created_by: 'ผู้ดูแลระบบ', created_date: new Date().toISOString(),
  // New cost & reference fields
  cost_before_vat: 0, cost_vat: 0, cost_total: 0,
  repair_before_vat: 0, repair_vat: 0, repair_total: 0,
  total_before_vat: 0, total_vat: 0, total_cost: 0,
  tax_invoice_no: '', tax_invoice_date: '',
  transfer_no: '', transfer_date: '',
  credit_note_no: '', credit_note_date: '',
  product_type: '',
  contract_no: ''
};

export type ReceiveFormErrors = {
  branch_id?: string;
  receive_date?: string;
  receive_id?: string;
  source_from?: string;
};

export const useStockReceiveForm = () => {
  const { items, allItems, addItem, updateItem, deleteItem, requestCancel, fetchItems } = useStockReceive();
  
  // Phase 1: Parameter Master Data Integration
  const { data: branches = [] } = useOgBranch();
  const { data: warehouses = [] } = useStWarehouses();
  const { data: brands = [] } = usePdProductBrand();
  const { data: models = [] } = usePdProductModel();
  const { data: colors = [] } = usePdProductColor();
  
  const { account } = useAuth();
  
  const userName = account 
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'ไม่ระบุ'
    : 'ไม่ระบุ';

  // === State ===
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'receive' | 'vehicle_form' | 'vehicle_list'>('receive');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedReceiveId, setSelectedReceiveId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'received' | 'pending' | 'cancelled'>('all');
  const [dateFilterVal, setDateFilterVal] = useState<DateFilterValue>({
    mode: 'range',
    from: '',
    to: ''
  });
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
  const [originalData, setOriginalData] = useState<StockReceiveItem | null>(null); // สำหรับทำ Audit Diff
  const [vehicleList, setVehicleList] = useState<ReceiveVehicleItem[]>([]);
  const [vehicleForm, setVehicleForm] = useState<ReceiveVehicleFormData>(() => ({ ...emptyVehicleForm, created_by: userName }));
  const [editingVehicleId, setEditingVehicleId] = useState<number | null>(null);

  // ── Excel Import State ──
  const [importedFile, setImportedFile] = useState<ImportedFileInfo | null>(null);

  // ── Chassis & Engine Real-time Check State ──
  const { vehicles: masterVehicles, refresh: refreshMasterVehicles } = useVehicleMaster();
  const [chassisStatus, setChassisStatus] = useState<'duplicate-unsold' | 'duplicate-sold' | null>(null);
  const [engineStatus, setEngineStatus] = useState<'duplicate-unsold' | 'duplicate-sold' | null>(null);

  // ── Auto-refresh Master Vehicles when Form opens ──
  useEffect(() => {
    if (isFormOpen) {
      refreshMasterVehicles();
    }
  }, [isFormOpen, refreshMasterVehicles]);

  // Logic: Auto Generate Receive ID if empty
  const { generateDocumentNumber } = useDocumentGenerator();

  useEffect(() => {
    if (isFormOpen && !editingId && !formData.receive_id && isTransactionActive) {
      const defaultBranchId = formData.branch_id || account?.branch_id || branches[0]?.id;
      const branchInfo = branches.find(b => b.id === defaultBranchId);
      const branchCode = branchInfo?.og_branch_code || account?.branch_code || 'B01';
      const newId = generateDocumentNumber('SR', branchCode);
      
      setFormData(prev => ({ ...prev, receive_id: newId, branch_id: defaultBranchId || 0 }));
    }
  }, [isFormOpen, editingId, formData.receive_id, isTransactionActive, formData.branch_id, branches, generateDocumentNumber]);

  // === Effects ===
  useEffect(() => {
    fetchItems(statusFilter);
  }, [fetchItems, statusFilter]);

  useEffect(() => {
    if (userName !== 'ไม่ระบุ' && !editingId) {
      setFormData(p => (['ไม่ระบุ', 'ผู้ดูแลระบบ'].includes(p.created_by ?? '') ? { ...p, created_by: userName } : p));
      setVehicleForm(p => (['ไม่ระบุ', 'ผู้ดูแลระบบ'].includes(p.created_by ?? '') ? { ...p, created_by: userName } : p));
    }
  }, [userName, editingId]);

  // ── Real-time Chassis Duplicate Check ──
  useEffect(() => {
    const chassis = (vehicleForm.chassis_no || '').trim().toUpperCase();
    if (!chassis) {
      setChassisStatus(null);
      return;
    }
    
    // 1. Check in current vehicleList (unsaved rows in form)
    const inCurrentList = vehicleList.some(v => v.id !== editingVehicleId && v.chassis_no.toUpperCase() === chassis);
    if (inCurrentList) {
      setChassisStatus('duplicate-unsold');
      return;
    }
    
    // 2. Check in master database
    const existing = masterVehicles.find((v: MasterVehicle) => v.chassis_no.toUpperCase() === chassis);
    if (!existing) {
      setChassisStatus(null);
      return;
    }
    
    // If editing an existing receive document, exclude own vehicles from duplicate trigger
    const isOwnVehicle = editingId && existing.receive_id === formData.receive_id;
    if (isOwnVehicle) {
      setChassisStatus(null);
      return;
    }
    
    // Check if the associated bill is cancelled
    const assocBill = allItems.find(item => item.receive_id === existing.receive_id);
    if (assocBill?.status === 'cancelled') {
      setChassisStatus(null);
      return;
    }
    
    const isSold = !!existing.contract_no;
    setChassisStatus(isSold ? 'duplicate-sold' : 'duplicate-unsold');
  }, [vehicleForm.chassis_no, vehicleList, editingVehicleId, masterVehicles, editingId, formData.receive_id, allItems]);

  // ── Real-time Engine Duplicate Check ──
  useEffect(() => {
    const engine = (vehicleForm.engine_no || '').trim().toUpperCase();
    if (!engine) {
      setEngineStatus(null);
      return;
    }
    
    // 1. Check in current vehicleList (unsaved rows in form)
    const inCurrentList = vehicleList.some(v => v.id !== editingVehicleId && v.engine_no.toUpperCase() === engine);
    if (inCurrentList) {
      setEngineStatus('duplicate-unsold');
      return;
    }
    
    // 2. Check in master database
    const existing = masterVehicles.find((v: MasterVehicle) => v.engine_no?.toUpperCase() === engine);
    if (!existing) {
      setEngineStatus(null);
      return;
    }
    
    // If editing an existing receive document, exclude own vehicles from duplicate trigger
    const isOwnVehicle = editingId && existing.receive_id === formData.receive_id;
    if (isOwnVehicle) {
      setEngineStatus(null);
      return;
    }
    
    // Check if the associated bill is cancelled
    const assocBill = allItems.find(item => item.receive_id === existing.receive_id);
    if (assocBill?.status === 'cancelled') {
      setEngineStatus(null);
      return;
    }
    
    const isSold = !!existing.contract_no;
    setEngineStatus(isSold ? 'duplicate-sold' : 'duplicate-unsold');
  }, [vehicleForm.engine_no, vehicleList, editingVehicleId, masterVehicles, editingId, formData.receive_id, allItems]);

  useEffect(() => {
    if (formData.receive_date) {
      const receiveDate = new Date(formData.receive_date);
      if (Number.isNaN(receiveDate.getTime())) return;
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
      setVehicleForm(prev => ({ ...prev, source_from: formData.source_from || 'พร้อมขาย' }));
    }
  }, [formData.source_from, editingVehicleId]);

  // ── Sync Header Tax Details to Vehicle Level (Requirement #33) ──
  const lastSyncedHeaderRef = useRef({
    invoice_no: undefined as string | undefined,
    invoice_date: undefined as string | undefined,
    invoice_issuer_name: undefined as string | undefined
  });

  // Reset comparison ref when form closes/resets
  useEffect(() => {
    if (!isFormOpen) {
      lastSyncedHeaderRef.current = {
        invoice_no: undefined,
        invoice_date: undefined,
        invoice_issuer_name: undefined
      };
    }
  }, [isFormOpen]);

  // 🔄 SYNC: คัดลอกเลขใบกำกับจากหัวบิล ลงไปที่รายการรถทุกคันอัตโนมัติ
  useEffect(() => {
    const invNo = (formData.invoice_no || '').trim();
    const invDate = formData.invoice_date || '';
    const invIssuer = formData.invoice_issuer_name || '';

    // Initialize ref on first run when form opens
    if (lastSyncedHeaderRef.current.invoice_no === undefined) {
      lastSyncedHeaderRef.current = {
        invoice_no: invNo,
        invoice_date: invDate,
        invoice_issuer_name: invIssuer
      };
      return;
    }

    const hasHeaderChanged = 
      lastSyncedHeaderRef.current.invoice_no !== invNo ||
      lastSyncedHeaderRef.current.invoice_date !== invDate ||
      lastSyncedHeaderRef.current.invoice_issuer_name !== invIssuer;

    if (hasHeaderChanged) {
      // 1. อัปเดตรถทุกคันในตาราง ให้ตรงกับหัวบิลที่แก้ไข (รวมถึงกรณีที่ถูกเคลียร์ว่าง)
      if (vehicleList.length > 0 && !editingVehicleId) {
        setVehicleList(prev => prev.map(v => ({
          ...v,
          invoice_no: invNo,
          invoice_date: invDate,
          invoice_issuer_name: invIssuer,
          tax_invoice_no: invNo,
          tax_invoice_date: invDate,
        })));
      }

      // 2. อัปเดตเตรียมไว้ในฟอร์มเพิ่มรถคันถัดไปด้วยครับ (เคลียร์หรืออัปเดตตามหัวบิล)
      setVehicleForm(prev => ({
        ...prev,
        invoice_no: invNo,
        invoice_date: invDate,
        invoice_issuer_name: invIssuer,
        tax_invoice_no: invNo,
        tax_invoice_date: invDate,
      }));

      // บันทึกค่าล่าสุดที่ซิงค์เสร็จแล้ว
      lastSyncedHeaderRef.current = {
        invoice_no: invNo,
        invoice_date: invDate,
        invoice_issuer_name: invIssuer
      };
    }
  }, [formData.invoice_no, formData.invoice_date, formData.invoice_issuer_name, editingVehicleId, vehicleList.length]);

  // 🔄 SYNC: คัดลอกคลังสินค้าจากหัวบิล (Tab 1) ลงไปที่สถานที่เก็บ (location) ของรถทุกคันอัตโนมัติ
  useEffect(() => {
    if (!formData.warehouse_id) return;
    const selectedWarehouse = warehouses.find(w => w.id === formData.warehouse_id);
    const defaultLocation = selectedWarehouse ? selectedWarehouse.warehouse_code || selectedWarehouse.warehouse_name : '';
    if (!defaultLocation) return;

    // 1. อัปเดตรถทุกคันในตาราง (ถ้ามีคลังสินค้าในหัวบิล)
    if (vehicleList.length > 0 && !editingVehicleId) {
      setVehicleList(prev => prev.map(v => ({
        ...v,
        location: defaultLocation || v.location,
      })));
    }

    // 2. อัปเดตเตรียมไว้ในฟอร์มเพิ่มรถคันถัดไปด้วยครับ
    setVehicleForm(prev => ({
      ...prev,
      location: defaultLocation || prev.location,
    }));
  }, [formData.warehouse_id, warehouses, editingVehicleId, vehicleList.length]);

  // Logic: "เมื่อกรอกเกรดขาออก หรือ ประเภทที่มาเปลี่ยน เปลี่ยนสถานะออโต้"
  useEffect(() => {
    // 🚩 กฎใหม่: ถ้าประเภทที่มาเป็น "พร้อมขาย" ให้ตั้งสถานะเป็น "พร้อมขาย" เลยครับนาย
    if (formData.source_from === 'พร้อมขาย') {
      if (vehicleForm.stock_status !== 'พร้อมขาย') {
        setVehicleForm(prev => ({ ...prev, stock_status: 'พร้อมขาย' }));
      }
      return;
    }

    // กฎเดิม: ถ้าไม่ใช่พร้อมขาย ให้ดูที่เกรดขาออก
    if (vehicleForm.current_status && vehicleForm.current_status !== '') {
      if (vehicleForm.stock_status !== 'Ready for Sale') {
        setVehicleForm(prev => ({ ...prev, stock_status: 'Ready for Sale' }));
      }
    } else if (vehicleForm.stock_status !== 'In Stock') {
      setVehicleForm(prev => ({ ...prev, stock_status: 'In Stock' }));
    }
  }, [vehicleForm.current_status]);

  // === Handlers ===
  const validateForm = () => {
    const errors: ReceiveFormErrors = {};
    if (!formData.branch_id) errors.branch_id = 'กรุณาเลือกสาขาที่รับสินค้า';
    
    if (formData.receive_date) {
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
    } else {
      errors.receive_date = 'กรุณาระบุวันรับ';
    }

    if (!formData.receive_id.trim()) errors.receive_id = 'กรุณาระบุเลขรับ';
    if (!formData.source_from) errors.source_from = 'กรุณาเลือกประเภทที่มา';
    setReceiveErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({ ...emptyReceiveForm, created_by: userName });
    setOriginalData(null);
    setIsTransactionActive(false);
    setVehicleList([]);
    setVehicleForm({ ...emptyVehicleForm, created_by: userName });
    setEditingId(null);
    setEditingVehicleId(null);
    setReceiveErrors({});
    setStatusFilter('all');
    setImportedFile(null);
  };

  const handleEdit = (item: StockReceiveItem) => {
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
      cancel_reason: item.cancel_reason,
      cancelled_by: item.cancelled_by,
      cancelled_date: item.cancelled_date,
      created_by: item.created_by ?? 'ไม่ระบุ',
      created_date: item.created_date ?? item.receive_date,
    });
    setVehicleList([...item.vehicles]);
    setOriginalData(item);
    setReceiveErrors({});
    setIsFormOpen(true);
    setIsTransactionActive(true);
    setActiveTab('receive');
    setTimeout(() => document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณต้องการลบใบรับรถนี้หรือไม่?');
    if (result.isConfirmed) deleteItem(id);
  };

  const handleCancelRequest = (id: number, reason: string) => {
    const item = items.find(i => i.id === id);
    if (!item) return;

    // Requirement #13: ป้องกันยกเลิกใบที่ขายแล้ว
    const hasSoldVehicle = item.vehicles.some(v => !!v.contract_no);
    if (hasSoldVehicle) {
      Alert.error('ไม่สามารถยกเลิกได้', 'ใบรับรถนี้มีรถบางคันที่เปิดขายไปแล้ว จึงไม่อนุญาตให้ยกเลิกเอกสารได้');
      return;
    }

    // Requirement #50: Audit Log for Cancellation
    const auditLog = createAuditEntry({
      action_type: 'CANCEL',
      module_name: 'stock-receive',
      ref_no: item.receive_id || String(id),
      performed_by: userName,
      reason: reason
    });
    console.log('[CANCEL AUDIT LOG]:', auditLog);
    
    requestCancel(id, reason);
  };

  const handleSave = async () => {
    if (!validateForm()) {
      setActiveTab('receive');
      Alert.warning('ข้อมูลยังไม่ครบ', 'กรุณากรอกข้อมูลที่มีเครื่องหมาย * ให้ครบก่อนบันทึก');
      return;
    }
    if (vehicleList.length === 0) {
      setActiveTab('vehicles');
      Alert.warning('ยังไม่มีรายการเลขถัง', 'กรุณาเพิ่มรายการเลขถังอย่างน้อย 1 รายการ');
      return;
    }

    const branchName = branches.find(b => b.id === formData.branch_id)?.og_branch_name || '-';
    const warehouseName = warehouses.find(w => w.id === formData.warehouse_id)?.warehouse_name || '-';
    
    const headerFields: ConfirmHeaderField[] = [
      { label: 'เลขที่ใบรับ', value: formData.receive_id || '<span class="text-slate-400 font-normal italic">รอสร้างอัตโนมัติ</span>' },
      { label: 'ผู้บันทึก / วันที่บันทึก', value: `${formData.created_by || '-'} <span class="font-normal text-slate-500">(${formData.created_date || '-'})</span>` },
      { label: 'สาขารับเข้า', value: branchName },
      { label: 'คลังสินค้า', value: warehouseName },
      
      { label: 'รหัส/ชื่อผู้จำหน่าย', value: `${formData.supplier_id ? `[${formData.supplier_id}] ` : ''}${formData.creditor_name || '-'}` },
      { label: 'วันที่รับเข้า', value: formData.receive_date || '-' },
      { label: 'ใบส่งสินค้า / วันที่', value: `${formData.delivery_no || '-'} <span class="font-normal text-slate-500 text-[11px]">(${formData.delivery_date || '-'})</span>` },
      { label: 'ใบกำกับภาษี / วันที่', value: `${formData.invoice_no || '-'} <span class="font-normal text-slate-500 text-[11px]">(${formData.invoice_date || '-'})</span>` },
      
      { label: 'ผู้ออกใบกำกับภาษี', value: formData.invoice_issuer_name || '-' },
      { label: 'สภาพรถรับเข้า', value: formData.condition || '-' },
      { label: 'ประเภทที่มา', value: formData.source_from || '-' },
      { label: 'หมายเหตุ', value: formData.remark || '-' },
    ];

    const result = await showVehicleConfirmAlert({
      headerFields,
      vehicleList,
      title: 'ตรวจสอบและยืนยันการบันทึก',
      headerTitle: 'บันทึกข้อมูลเอกสารรับสินค้า',
    });

    if (!result.isConfirmed) return;


    const vehicleData: ReceiveVehicleFormData[] = vehicleList.map(v => ({
      ...v,
      license_plate: v.license_plate ?? '',
      sub_model: v.sub_model ?? '',
      type_code: v.type_code ?? '',
      Tax_Expire_Dat: v.Tax_Expire_Dat ?? '',
      receive_condition: v.receive_condition ?? '',
      current_status: v.current_status ?? '',
      source_from: v.source_from ?? '',
      remark: v.remark ?? '',
      aging_days: v.aging_days ?? 0,
      created_by: v.created_by ?? formData.created_by,
      created_date: v.created_date ?? formData.created_date,
      // Cost & Reference fallbacks
      cost_before_vat: v.cost_before_vat ?? 0,
      cost_vat: v.cost_vat ?? 0,
      cost_total: v.cost_total ?? 0,
      repair_before_vat: v.repair_before_vat ?? 0,
      repair_vat: v.repair_vat ?? 0,
      repair_total: v.repair_total ?? 0,
      total_before_vat: v.total_before_vat ?? 0,
      total_vat: v.total_vat ?? 0,
      total_cost: v.total_cost ?? 0,
      tax_invoice_no: v.tax_invoice_no ?? '',
      tax_invoice_date: v.tax_invoice_date ?? '',
      transfer_no: v.transfer_no ?? '',
      transfer_date: v.transfer_date ?? '',
      credit_note_no: v.credit_note_no ?? '',
      credit_note_date: v.credit_note_date ?? '',
      product_type: v.product_type ?? ''
    }));

    // 🛡️ SYNC BACK TO HEADER: If header invoice details are empty, populate them from the first vehicle that has them
    let finalFormData = { ...formData };
    if (!finalFormData.invoice_no?.trim()) {
      const sampleVehicle = vehicleData.find(v => v.tax_invoice_no || v.invoice_no);
      if (sampleVehicle) {
        finalFormData.invoice_no = sampleVehicle.tax_invoice_no || sampleVehicle.invoice_no || '';
        finalFormData.invoice_date = sampleVehicle.tax_invoice_date || sampleVehicle.invoice_date || '';
        finalFormData.invoice_issuer_name = sampleVehicle.invoice_issuer_name || finalFormData.invoice_issuer_name || '';
      }
    }

    if (editingId) {
      // Requirement #49: Audit Log for UPDATE
      const trackedFields = ['branch_id', 'warehouse_id', 'supplier_id', 'invoice_no', 'remark'];
      const changes = originalData ? trackChanges(originalData, finalFormData, trackedFields) : [];
      
      const auditLog = createAuditEntry({
        action_type: 'UPDATE',
        module_name: 'stock-receive',
        ref_no: finalFormData.receive_id,
        performed_by: userName,
        reason: 'แก้ไขข้อมูลใบรับสินค้า',
        changes
      });
      console.log('[UPDATE AUDIT LOG]:', auditLog);
      
      updateItem(editingId, finalFormData, vehicleData);
    } else {
      // Requirement #48: Audit Log for CREATE
      const auditLog = createAuditEntry({
        action_type: 'CREATE',
        module_name: 'stock-receive',
        ref_no: finalFormData.receive_id,
        performed_by: userName,
        reason: `รับรถใหม่จำนวน ${vehicleData.length} คัน`
      });
      console.log('[CREATE AUDIT LOG]:', auditLog);
      
      const finalData = { ...finalFormData, status: 'received' as const };
      addItem(finalData, vehicleData);
    }
    
    resetForm();
    setIsFormOpen(false);
  };

  const onAddVehicle = () => {
    const chassis = vehicleForm.chassis_no.trim().toUpperCase();
    const engine = vehicleForm.engine_no.trim().toUpperCase();

    // 0. 🛡️ Block if there is a known duplicate in the master DB (unsold)
    if (chassisStatus === 'duplicate-unsold') {
      Alert.error('เลขตัวถังซ้ำ', `เลขตัวถัง ${chassis} ยังไม่ได้ขาย มีอยู่ในระบบแล้ว ไม่สามารถบันทึกซ้ำได้`);
      return;
    }
    if (engineStatus === 'duplicate-unsold') {
      Alert.error('เลขเครื่องซ้ำ', `เลขเครื่อง ${engine} ยังไม่ได้ขาย มีอยู่ในระบบแล้ว ไม่สามารถบันทึกซ้ำได้`);
      return;
    }

    // 1. 🔍 Duplicate Check in the CURRENT FORM LIST (Table below)
    const isChassisDup = vehicleList.some((v) => 
      v.chassis_no.toUpperCase() === chassis && (editingVehicleId !== null ? v.id !== editingVehicleId : true)
    );
    const isEngineDup = vehicleList.some((v) => 
      v.engine_no.toUpperCase() === engine && (editingVehicleId !== null ? v.id !== editingVehicleId : true)
    );
    
    if (isChassisDup) {
      Alert.error('เลขตัวถังซ้ำ', `มีเลขตัวถัง ${chassis} อยู่ในรายการรับเข้าหน้านี้แล้ว`);
      return;
    }
    if (isEngineDup) {
      Alert.error('เลขเครื่องซ้ำ', `มีเลขเครื่อง ${engine} อยู่ในรายการรับเข้าหน้านี้แล้ว`);
      return;
    }

    // 2. 🔍 Also check against global Master Database (Safety Check)
    const existsInMaster = masterVehicles.find(v => 
      v.chassis_no.toUpperCase() === chassis || v.engine_no?.toUpperCase() === engine
    );

    if (existsInMaster && !editingId && !existsInMaster.contract_no) {
       const type = existsInMaster.chassis_no.toUpperCase() === chassis ? 'เลขตัวถัง' : 'เลขเครื่อง';
       const val = existsInMaster.chassis_no.toUpperCase() === chassis ? chassis : engine;
       Alert.error(`${type}มีในระบบแล้ว`, `${type} ${val} มีอยู่ในสต็อกหลักแล้วและยังไม่ได้ขาย`);
       return;
    }

    // ✅ Everything OK -> Add or Update the row
    if (editingVehicleId !== null) {
      const newList = [...vehicleList];
      const idx = newList.findIndex(v => v.id === editingVehicleId);
      if (idx !== -1) {
        newList[idx] = { ...vehicleForm, condition: formData.condition, id: editingVehicleId };
        setVehicleList(newList);
      }
      setEditingVehicleId(null);
    } else {
      setVehicleList(prev => [...prev, { ...vehicleForm, id: Date.now(), condition: formData.condition }]);
    }

    // ✨ Reset form for next car (Keep invoice info from header)
    const selectedWarehouse = warehouses.find(w => w.id === formData.warehouse_id);
    const defaultLocation = selectedWarehouse ? selectedWarehouse.warehouse_code || selectedWarehouse.warehouse_name : '';

    setVehicleForm({ 
      ...emptyVehicleForm, 
      created_by: userName, 
      source_from: formData.source_from || 'พร้อมขาย',
      invoice_no: (formData.invoice_no || '').trim(),
      invoice_date: formData.invoice_date || '',
      invoice_issuer_name: formData.invoice_issuer_name || '',
      tax_invoice_no: (formData.invoice_no || '').trim(),
      tax_invoice_date: formData.invoice_date || '',
      location: defaultLocation || '',
    });
    setChassisStatus(null);
    setEngineStatus(null);
  };

  const handleImportExcel = (importedItems: ReceiveVehicleItem[], fileInfo: ImportedFileInfo) => {
    if (importedItems.length === 0) return;

    // กรองเอาเฉพาะรายการที่ตรงกับประเภทที่มาที่เลือกไว้ใน Header
    const selectedSource = formData.source_from || 'พร้อมขาย';
    const filteredSourceItems = importedItems.filter(item => {
      return item.stock_status === selectedSource || item.source_from === selectedSource;
    });

    if (filteredSourceItems.length === 0) {
      Alert.warning('ไม่พบข้อมูลที่ตรงกัน', `ในไฟล์ Excel ไม่มีรายการรถที่มีสถานะเป็น "${selectedSource}"`);
      return;
    }

    // ดึงคลังสินค้าเริ่มต้นจาก Tab 1 หากมีการเลือกไว้
    const selectedWarehouse = warehouses.find(w => w.id === formData.warehouse_id);
    const defaultLocation = selectedWarehouse ? selectedWarehouse.warehouse_code || selectedWarehouse.warehouse_name : '';

    // รายการรถที่ผ่านการคัดกรองความซ้ำซ้อน
    const validItems: ReceiveVehicleItem[] = [];
    const duplicateChassis: string[] = [];
    const duplicateEngine: string[] = [];
    const internalDuplicates: string[] = [];

    // เก็บค่าตัวสแกนหาตัวซ้ำภายในเซ็ต Excel เดียวกัน
    const seenChassis = new Set<string>();
    const seenEngine = new Set<string>();

    for (const item of filteredSourceItems) {
      const chassis = (item.chassis_no || '').trim().toUpperCase();
      const engine = (item.engine_no || '').trim().toUpperCase();

      if (!chassis) continue;

      // 1. ตรวจสอบซ้ำภายในไฟล์ Excel เดียวกัน
      if (seenChassis.has(chassis) || (engine && seenEngine.has(engine))) {
        internalDuplicates.push(chassis);
        continue;
      }

      // 2. ตรวจสอบซ้ำกับรถในตาราง (Current List)
      const isChassisDupInList = vehicleList.some(v => v.chassis_no.toUpperCase() === chassis);
      const isEngineDupInList = engine ? vehicleList.some(v => v.engine_no.toUpperCase() === engine) : false;

      if (isChassisDupInList || isEngineDupInList) {
        if (isChassisDupInList) duplicateChassis.push(chassis);
        else duplicateEngine.push(engine);
        continue;
      }

      // 3. ตรวจสอบซ้ำกับฐานข้อมูลรถยนต์หลัก (Master Vehicles) เฉพาะคันที่ยังไม่ได้ขาย
      const masterDup = masterVehicles.find(mv => mv.chassis_no.toUpperCase() === chassis);
      const masterEngineDup = engine ? masterVehicles.find(mv => mv.engine_no?.toUpperCase() === engine) : null;

      const assocChassisBill = masterDup ? allItems.find(item => item.receive_id === masterDup.receive_id) : null;
      const isChassisBillCancelled = assocChassisBill && assocChassisBill.status === 'cancelled';

      const assocEngineBill = masterEngineDup ? allItems.find(item => item.receive_id === masterEngineDup.receive_id) : null;
      const isEngineBillCancelled = assocEngineBill && assocEngineBill.status === 'cancelled';

      const isMasterUnsold = masterDup && !masterDup.contract_no && !isChassisBillCancelled;
      const isMasterEngineUnsold = masterEngineDup && !masterEngineDup.contract_no && !isEngineBillCancelled;

      if (isMasterUnsold || isMasterEngineUnsold) {
        if (isMasterUnsold) duplicateChassis.push(chassis);
        else duplicateEngine.push(engine);
        continue;
      }

      // ผ่านเกณฑ์ความปลอดภัย -> เพิ่มลงในรายการนำเข้า
      seenChassis.add(chassis);
      if (engine) seenEngine.add(engine);

      validItems.push({
        ...item,
        id: item.id || (Date.now() + Math.random()),
        location: defaultLocation || item.location || ''
      });
    }

    const totalDuplicates = duplicateChassis.length + duplicateEngine.length + internalDuplicates.length;
    const sourceSkippedCount = importedItems.length - filteredSourceItems.length;

    if (validItems.length === 0) {
      // 🚨 บล็อกทั้งหมดหากไม่มีรายการใดผ่านเกณฑ์เลย
      Alert.error(
        'นำเข้าข้อมูลล้มเหลว', 
        `รายการรถทั้งหมดจำนวน ${filteredSourceItems.length} รายการ ซ้ำกับสต็อกหลักที่มีอยู่ในระบบ หรือซ้ำกับในรายการรับเข้าปัจจุบัน!`
      );
      return;
    }

    setVehicleList(prev => [...prev, ...validItems]);
    setImportedFile({
      ...fileInfo,
      vehicleCount: validItems.length
    });

    // 📣 สรุปผลการนำเข้าอย่างสวยงามเป็นระเบียบ
    if (totalDuplicates > 0 || sourceSkippedCount > 0) {
      let msg = `นำเข้าข้อมูลรถสำเร็จ ${validItems.length} รายการ`;
      let subMsg = '';
      
      if (totalDuplicates > 0) {
        subMsg += `ข้ามรายการซ้ำในระบบ ${totalDuplicates} รายการ\n`;
      }
      if (sourceSkippedCount > 0) {
        subMsg += `ข้ามรายการที่สถานะไม่ตรงกับ "${selectedSource}" ${sourceSkippedCount} รายการ`;
      }

      Alert.warning(msg, subMsg.trim());
    } else {
      Alert.success(`นำเข้าข้อมูลรถจำนวน ${validItems.length} รายการเรียบร้อยแล้ว`);
    }
    setActiveTab('vehicle_list');
  };

  const handleCancelImport = () => {
    Alert.confirm('ยกเลิกไฟล์ Excel นี้?', 'รายการรถที่นำเข้าจากไฟล์นี้จะถูกลบออกทั้งหมด').then(r => {
      if (r.isConfirmed) {
        setVehicleList([]);
        setImportedFile(null);
        Alert.toast('ยกเลิกไฟล์ Excel เรียบร้อย', 'success');
      }
    });
  };

  /** onBlur เลขตัวถัง: ตรวจกับ DB ว่าซ้ำไหม และตรวจใน List ปัจจุบันด้วย */
  const handleChassisBlur = () => {
    const chassis = vehicleForm.chassis_no.trim().toUpperCase();
    if (!chassis) { setChassisStatus(null); return; }

    // 1. ตรวจใน List ปัจจุบัน (ที่กำลังคีย์ในหน้านี้แต่ยังไม่บันทึก)
    const inCurrentList = vehicleList.some(v => v.id !== editingVehicleId && v.chassis_no.toUpperCase() === chassis);
    if (inCurrentList) {
      setChassisStatus('duplicate-unsold');
      return;
    }

    // 2. ค้นหารถใน Master (ที่บันทึกไปแล้วในบิลอื่น)
    const existing = masterVehicles.find((v: MasterVehicle) => v.chassis_no.toUpperCase() === chassis);

    if (!existing) {
      setChassisStatus(null);
    } else {
      const assocBill = allItems.find(item => item.receive_id === existing.receive_id);
      const isBillCancelled = assocBill && assocBill.status === 'cancelled';
      
      if (isBillCancelled) {
        setChassisStatus(null);
      } else {
        const isSold = !!existing.contract_no;
        if (!isSold) {
          setChassisStatus('duplicate-unsold');
        } else {
          setChassisStatus('duplicate-sold');
          // Auto-fill...
          setVehicleForm(prev => ({
            ...prev,
            brand: existing.brand_name || prev.brand,
            model_desc: existing.model_name || prev.model_desc,
            sub_model: existing.sub_model || prev.sub_model,
            color: existing.color_name || prev.color,
            engine_no: existing.engine_no || prev.engine_no,
          }));
        }
      }
    }
  };

  /** onBlur เลขเครื่อง: ตรวจสอบความซ้ำซ้อนทั้งใน List และ Master */
  const handleEngineBlur = () => {
    const engine = vehicleForm.engine_no.trim().toUpperCase();
    if (!engine) { setEngineStatus(null); return; }

    // 1. ตรวจใน List ปัจจุบัน
    const inCurrentList = vehicleList.some(v => v.id !== editingVehicleId && v.engine_no.toUpperCase() === engine);
    if (inCurrentList) {
      setEngineStatus('duplicate-unsold');
      return;
    }

    // 2. ตรวจใน Master
    const existing = masterVehicles.find((v: MasterVehicle) => v.engine_no?.toUpperCase() === engine);

    if (!existing) {
      setEngineStatus(null);
    } else {
      const assocBill = allItems.find(item => item.receive_id === existing.receive_id);
      const isBillCancelled = assocBill && assocBill.status === 'cancelled';
      
      if (isBillCancelled) {
        setEngineStatus(null);
      } else {
        const isSold = !!existing.contract_no;
        if (!isSold) {
          setEngineStatus('duplicate-unsold');
        } else {
          setEngineStatus('duplicate-sold');
        }
      }
    }
  };

  const handleExportExcel = async () => {
    if (vehicleList.length === 0) {
      Alert.info('ไม่มีข้อมูล', 'กรุณาเพิ่มรายการชุดข้อมูลก่อนทำการส่งออก');
      return;
    }
    try {
      const { exportToExcel } = await import('@/features/stock/utils/excelUtils');
      const dataToExport = vehicleList.map(v => ({
        ...v,
        receive_id: formData.receive_id,
        receive_date: formData.receive_date,
        branch_name: branches.find(b => b.id === formData.branch_id)?.og_branch_name || '',
        condition: formData.condition || 'รถใหม่',
      }));
      exportToExcel(dataToExport, `stock_receive_${formData.receive_id || 'new'}.xlsx`);
    } catch (error) {
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถส่งออกข้อมูลได้');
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
    
    // Date Filtering Logic
    let matchesDate = true;
    if (i.receive_date) {
      const rDate = i.receive_date.split('T')[0] ?? '';
      if (dateFilterVal.mode === 'range') {
        if (dateFilterVal.from) {
          matchesDate = matchesDate && rDate >= dateFilterVal.from;
        }
        if (dateFilterVal.to) {
          matchesDate = matchesDate && rDate <= dateFilterVal.to;
        }
      } else if (dateFilterVal.mode === 'lt') {
        if (dateFilterVal.value) {
          matchesDate = matchesDate && rDate < dateFilterVal.value;
        }
      } else if (dateFilterVal.mode === 'gt') {
        if (dateFilterVal.value) {
          matchesDate = matchesDate && rDate > dateFilterVal.value;
        }
      }
    }
    
    return matchesSearch && matchesStatus && matchesDate;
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
    allItems: allItems || [],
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
    dateFilterVal, setDateFilterVal,
    modals, setModalOpen,
    // Form State
    formData, setFormData, vehicleList, setVehicleList,
    vehicleForm, setVehicleForm, editingVehicleId, setEditingVehicleId,
    receiveErrors, setReceiveErrors,
    importedFile, setImportedFile,
    chassisStatus, setChassisStatus,
    engineStatus, setEngineStatus,
    // Handlers
    resetForm, handleEdit, handleDelete, handleCancelRequest, handleSave,
    handleImportExcel, handleCancelImport, handleExportExcel,
    handleChassisBlur, handleEngineBlur,
    validateForm, onAddVehicle, fetchItems,
    isTransactionActive, setIsTransactionActive
  };
};
