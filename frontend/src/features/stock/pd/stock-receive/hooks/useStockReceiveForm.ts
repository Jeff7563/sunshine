import { exportToExcel } from '@/features/stock/utils/excelUtils';
import { useState, useEffect } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useStStockReceive } from '@/regionAPI/st/st_stock_receive';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { trackChanges, createAuditEntry } from '@/features/stock/utils/auditLogger';
import { showVehicleConfirmAlert, ConfirmHeaderField } from '@/utils/vehicleConfirmAlert.tsx';
import type { StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem, StockReceiveItem } from '../types';
import { stockReceiveFormSchema } from '../types';
import { type ImportedFileInfo } from '../components/ReceiveTabContent';
import { DateFilterValue } from '@/components/data-display';
import { useOgBranch } from '@/regionAPI/og/og_branch/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/hook';
import { usePdProductTypeVehicle } from '@/regionAPI/pd/pd_product_type_vehicle';
import { usePdProductCondition } from '@/regionAPI/pd/pd_product_condition/hook';
import { useCurrentBranch } from '@/regionAPI/auth/hook';

import { useChassisEngineValidation } from './useChassisEngineValidation';
import { useVehicleFormSync } from './useVehicleFormSync';
import { useReceiveFilters } from './useReceiveFilters';
import { emptyVehicleForm, createReceiveFormWithUser, createVehicleFormWithUser } from './useReceiveFormDefaults';

export interface ModalsState {
  branch: boolean;
  warehouse: boolean;
  creditor: boolean;
  invoice_issuer: boolean;
  brand: boolean;
  model: boolean;
  color: boolean;
  storage: boolean;
  vehicle: boolean;
}

export type ReceiveFormErrors = {
  branch_id?: string;
  receive_date?: string;
  receive_id?: string;
  source_from?: string;
};

export const useStockReceiveForm = () => {
  const { items, allItems, addItem, updateItem, deleteItem, requestCancel, fetchItems } = useStStockReceive();
  
  const { data: branches = [] } = useOgBranch();
  const { data: warehouses = [] } = useStWarehouses();
  const { data: brands = [] } = usePdProductBrand();
  const { data: models = [] } = usePdProductModel();
  const { data: colors = [] } = usePdProductColor();
  const { data: productGroups = [] } = usePdProductTypeVehicle();
  const { data: vehicleConditions = [] } = usePdProductCondition();

  const { account } = useAuth();
  const currentBranch = useCurrentBranch();

  // กลุ่มสินค้า: ดึงจาก pd_product_type_vehicle (value=id, label=code - name)
  const productGroupOptions = productGroups.map((g) => ({
    value: g.id,
    label: g.code ? `${g.code} - ${g.name}` : g.name,
  }));

  // ประเภทรถ: ดึงจาก pd_product_conditions (เก็บ condition เป็นชื่อ เพื่อให้ map คลังอัตโนมัติได้)
  const vehicleConditionOptions = vehicleConditions.map((c) => ({
    value: c.name,
    label: c.name,
  }));
  
  const userName = account 
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'ไม่ระบุ'
    : 'ไม่ระบุ';

  // === UI State ===
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'receive' | 'vehicle_form' | 'vehicle_list' | 'accessories'>('receive');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedReceiveId, setSelectedReceiveId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'received' | 'pending' | 'cancelled'>('all');
  const [dateFilterVal, setDateFilterVal] = useState<DateFilterValue>({ mode: 'range', from: '', to: '' });
  const [receiveErrors, setReceiveErrors] = useState<ReceiveFormErrors>({});

  // Lookup Modals State
  const [modals, setModals] = useState<ModalsState>({
    branch: false, warehouse: false, creditor: false, invoice_issuer: false,
    brand: false, model: false, color: false, storage: false, vehicle: false
  });

  const setModalOpen = (key: keyof ModalsState, isOpen: boolean) => {
    setModals(prev => ({ ...prev, [key]: isOpen }));
  };

  // Form State
  const [formData, setFormData] = useState<StockReceiveFormData>(() => createReceiveFormWithUser(userName));
  const [originalData, setOriginalData] = useState<StockReceiveItem | null>(null);
  const [vehicleList, setVehicleList] = useState<ReceiveVehicleItem[]>([]);
  const [vehicleForm, setVehicleForm] = useState<ReceiveVehicleFormData>(() => createVehicleFormWithUser(userName));
  const [editingVehicleId, setEditingVehicleId] = useState<number | null>(null);

  // Excel Import State
  const [importedFile, setImportedFile] = useState<ImportedFileInfo | null>(null);
  const [previewImportData, setPreviewImportData] = useState<{ 
    items: (ReceiveVehicleItem & { importError?: string })[]; 
    fileInfo: ImportedFileInfo; 
  } | null>(null);

  // Master Vehicles
  const { vehicles: masterVehicles, refresh: refreshMasterVehicles } = useVehicleMaster();

  // === Custom Hooks ===
  const {
    chassisStatus, setChassisStatus,
    engineStatus, setEngineStatus,
    handleChassisBlur, handleEngineBlur
  } = useChassisEngineValidation({
    vehicleForm,
    vehicleList,
    editingVehicleId,
    masterVehicles,
    editingId,
    formDataReceiveId: formData.receive_id,
    allItems
  });

  useVehicleFormSync({
    formData,
    vehicleForm,
    setVehicleForm,
    vehicleList,
    setVehicleList,
    editingVehicleId,
    isFormOpen,
    warehouses
  });

  const { filteredItems } = useReceiveFilters({
    items,
    searchTerm,
    statusFilter,
    dateFilterVal
  });

  // Auto-refresh Master Vehicles when Form opens
  useEffect(() => {
    if (isFormOpen) {
      refreshMasterVehicles();
    }
  }, [isFormOpen, refreshMasterVehicles]);

  // Auto Generate Receive ID
  const { generateDocumentNumber } = useDocumentGenerator();

  useEffect(() => {
    if (isFormOpen && !editingId && !formData.receive_id && isTransactionActive) {
      const defaultBranchId = formData.branch_id || account?.branch_id || branches[0]?.og_branch_id;
      const branchInfo = branches.find(b => b.og_branch_id === defaultBranchId);
      const branchCode = branchInfo?.og_branch_code || account?.branch_code || 'B01';
      const newId = generateDocumentNumber('SR');
      
      let defaultWarehouseId = 0;
      if (formData.condition === 'รถใหม่') {
        const wh = warehouses.find(w => w.warehouse_name === 'คลังรถใหม่' && w.branch_code === branchCode);
        if (wh) defaultWarehouseId = wh.id;
      } else {
        const wh = warehouses.find(w => w.warehouse_name === 'คลังมือสอง' && w.branch_code === branchCode);
        if (wh) defaultWarehouseId = wh.id;
      }
      
      setFormData(prev => ({ 
        ...prev, 
        receive_id: newId, 
        branch_id: defaultBranchId || 0,
        warehouse_id: defaultWarehouseId,
        source_from: formData.condition === 'รถใหม่' ? 'พร้อมขาย' : prev.source_from
      }));
    }
  }, [isFormOpen, editingId, formData.receive_id, isTransactionActive, formData.branch_id, branches, warehouses, formData.condition, account?.branch_id, account?.branch_code, generateDocumentNumber]);

  // Lock สาขาที่รับ = สาขาของ user จาก token (เลือกเองไม่ได้)
  useEffect(() => {
    if (editingId) return; // ตอนแก้ไขใช้สาขาเดิมของเอกสาร
    if (currentBranch.branch_id && formData.branch_id !== currentBranch.branch_id) {
      setFormData((p) => ({ ...p, branch_id: currentBranch.branch_id as number }));
    }
  }, [currentBranch.branch_id, editingId, formData.branch_id]);

  // Fetch items on status filter change
  useEffect(() => {
    fetchItems(statusFilter);
  }, [fetchItems, statusFilter]);

  // Update created_by when userName changes
  useEffect(() => {
    if (userName !== 'ไม่ระบุ' && !editingId) {
      setFormData(p => (['ไม่ระบุ', 'ผู้ดูแลระบบ'].includes(p.created_by ?? '') ? { ...p, created_by: userName } : p));
      setVehicleForm(p => (['ไม่ระบุ', 'ผู้ดูแลระบบ'].includes(p.created_by ?? '') ? { ...p, created_by: userName } : p));
    }
  }, [userName, editingId]);

  // Auto-populate Invoice Issuer when Supplier changes
  useEffect(() => {
    if (formData.supplier_id && formData.creditor_name && !formData.invoice_issuer_name) {
      setFormData(prev => ({ ...prev, invoice_issuer_name: prev.creditor_name }));
    }
  }, [formData.supplier_id, formData.creditor_name, formData.invoice_issuer_name]);

  // === Handlers ===
  const validateForm = () => {
    const result = stockReceiveFormSchema.safeParse(formData);
    if (!result.success) {
      const errors: ReceiveFormErrors = {};
      result.error.issues.forEach(issue => {
        const path = issue.path[0] as keyof ReceiveFormErrors;
        if (path && !errors[path]) {
          errors[path] = issue.message;
        }
      });
      setReceiveErrors(errors);
      return false;
    }
    setReceiveErrors({});
    return true;
  };

  const resetForm = () => {
    setFormData(createReceiveFormWithUser(userName));
    setOriginalData(null);
    setIsTransactionActive(false);
    setVehicleList([]);
    setVehicleForm(createVehicleFormWithUser(userName));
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
      condition: item.condition, source_from: item.source_from || 'พร้อมขาย',
      status: item.status, remark: item.remark ?? '',
      cancel_reason: item.cancel_reason, cancelled_by: item.cancelled_by,
      cancelled_date: item.cancelled_date, created_by: item.created_by ?? 'ไม่ระบุ',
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

    const hasSoldVehicle = item.vehicles.some(v => !!v.contract_no);
    if (hasSoldVehicle) {
      Alert.error('ไม่สามารถยกเลิกได้', 'ใบรับรถนี้มีรถบางคันที่เปิดขายไปแล้ว จึงไม่อนุญาตให้ยกเลิกเอกสารได้');
      return;
    }

    const auditLog = createAuditEntry({
      action_type: 'CANCEL', module_name: 'stock-receive',
      ref_no: item.receive_id || String(id), performed_by: userName, reason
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
      setActiveTab('vehicle_list');
      Alert.warning('ยังไม่มีรายการเลขถัง', 'กรุณาเพิ่มรายการเลขถังอย่างน้อย 1 รายการ');
      return;
    }

    const branchName = branches.find(b => b.og_branch_id === formData.branch_id)?.og_branch_name || '-';
    const warehouseName = warehouses.find(w => w.id === formData.warehouse_id)?.warehouse_name || '-';
    
    const headerFields: ConfirmHeaderField[] = [
      { label: 'เลขที่รับ', value: formData.receive_id || '<span class="text-slate-400 font-normal italic">รอสร้างอัตโนมัติ</span>' },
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

    const result = (await showVehicleConfirmAlert({
      headerFields, vehicleList: vehicleList as any,
      title: 'ตรวจสอบและยืนยันการบันทึก', headerTitle: 'บันทึกข้อมูลเอกสารรับสินค้า',
    })) as any;

    if (!result?.isConfirmed) return;

    const vehicleData: ReceiveVehicleFormData[] = vehicleList.map(v => ({
      ...v,
      license_plate: v.license_plate ?? '', sub_model: v.sub_model ?? '', type_code: v.type_code ?? '',
      Tax_Expire_Dat: v.Tax_Expire_Dat ?? '', receive_condition: v.receive_condition ?? '',
      current_status: v.current_status ?? '', source_from: v.source_from ?? '', remark: v.remark ?? '',
      aging_days: v.aging_days ?? 0, created_by: v.created_by ?? formData.created_by,
      created_date: v.created_date ?? formData.created_date,
      cost_before_vat: v.cost_before_vat ?? 0, cost_vat: v.cost_vat ?? 0, cost_total: v.cost_total ?? 0,
      repair_before_vat: v.repair_before_vat ?? 0, repair_vat: v.repair_vat ?? 0, repair_total: v.repair_total ?? 0,
      total_before_vat: v.total_before_vat ?? 0, total_vat: v.total_vat ?? 0, total_cost: v.total_cost ?? 0,
      tax_invoice_no: v.tax_invoice_no ?? '', tax_invoice_date: v.tax_invoice_date ?? '',
      transfer_no: v.transfer_no ?? '', transfer_date: v.transfer_date ?? '',
      credit_note_no: v.credit_note_no ?? '', credit_note_date: v.credit_note_date ?? '', product_type: v.product_type ?? ''
    }));

    const finalFormData = { ...formData };
    if (!finalFormData.invoice_no?.trim()) {
      const sampleVehicle = vehicleData.find(v => v.tax_invoice_no || v.invoice_no);
      if (sampleVehicle) {
        finalFormData.invoice_no = sampleVehicle.tax_invoice_no || sampleVehicle.invoice_no || '';
        finalFormData.invoice_date = sampleVehicle.tax_invoice_date || sampleVehicle.invoice_date || '';
        finalFormData.invoice_issuer_name = sampleVehicle.invoice_issuer_name || finalFormData.invoice_issuer_name || '';
      }
    }

    if (editingId) {
      const trackedFields = ['branch_id', 'warehouse_id', 'supplier_id', 'invoice_no', 'remark'];
      const changes = originalData ? trackChanges(originalData, finalFormData, trackedFields) : [];
      
      const auditLog = createAuditEntry({
        action_type: 'UPDATE', module_name: 'stock-receive',
        ref_no: finalFormData.receive_id, performed_by: userName,
        reason: 'แก้ไขข้อมูลใบรับสินค้า', changes
      });
      console.log('[UPDATE AUDIT LOG]:', auditLog);
      
      updateItem(editingId, finalFormData, vehicleData);
    } else {
      const auditLog = createAuditEntry({
        action_type: 'CREATE', module_name: 'stock-receive',
        ref_no: finalFormData.receive_id, performed_by: userName,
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

    if (chassisStatus === 'duplicate-unsold') {
      Alert.error('เลขตัวถังซ้ำ', `เลขตัวถัง ${chassis} ยังไม่ได้ขาย มีอยู่ในระบบแล้ว ไม่สามารถบันทึกซ้ำได้`);
      return;
    }
    if (engineStatus === 'duplicate-unsold') {
      Alert.error('เลขเครื่องซ้ำ', `เลขเครื่อง ${engine} ยังไม่ได้ขาย มีอยู่ในระบบแล้ว ไม่สามารถบันทึกซ้ำได้`);
      return;
    }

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

    const existsInMaster = masterVehicles.find(v => 
      v.chassis_no.toUpperCase() === chassis || v.engine_no?.toUpperCase() === engine
    );

    if (existsInMaster && !editingId && !existsInMaster.contract_no) {
       const type = existsInMaster.chassis_no.toUpperCase() === chassis ? 'เลขตัวถัง' : 'เลขเครื่อง';
       const val = existsInMaster.chassis_no.toUpperCase() === chassis ? chassis : engine;
       Alert.error(`${type}มีในระบบแล้ว`, `${type} ${val} มีอยู่ในสต็อกหลักแล้วและยังไม่ได้ขาย`);
       return;
    }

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

    const selectedWarehouse = warehouses.find(w => w.id === formData.warehouse_id);
    const defaultLocation = selectedWarehouse ? selectedWarehouse.warehouse_code || selectedWarehouse.warehouse_name : '';

    setVehicleForm({ 
      ...emptyVehicleForm, 
      created_by: userName, 
      source_from: formData.source_from || 'พร้อมขาย',
      invoice_no: (formData.delivery_no || '').trim(),
      invoice_date: formData.delivery_date || '',
      invoice_issuer_name: formData.invoice_issuer_name || '',
      tax_invoice_no: formData.is_separate_invoice ? (formData.invoice_no || '').trim() : (formData.delivery_no || '').trim(),
      tax_invoice_date: formData.is_separate_invoice ? (formData.invoice_date || '') : (formData.delivery_date || ''),
      location: defaultLocation || '',
    });
    setChassisStatus(null);
    setEngineStatus(null);
  };

  const handleImportExcel = (importedItems: ReceiveVehicleItem[], fileInfo: ImportedFileInfo) => {
    if (importedItems.length === 0) return;

    const selectedWarehouse = warehouses.find(w => w.id === formData.warehouse_id);
    const defaultLocation = selectedWarehouse ? selectedWarehouse.warehouse_code || selectedWarehouse.warehouse_name : '';

    const previewItems = importedItems.map((item, idx) => {
      const chassis = (item.chassis_no || '').trim().toUpperCase();
      let error = '';

      if (!chassis) {
        error = 'ไม่มีเลขตัวถัง';
      } else {
        const isChassisDupInList = vehicleList.some(v => v.chassis_no.toUpperCase() === chassis);
        if (isChassisDupInList) error = 'เลขตัวถังซ้ำกับในรายการที่คีย์อยู่';
        
        if (!error) {
          const masterDup = masterVehicles.find(mv => mv.chassis_no.toUpperCase() === chassis);
          const assocChassisBill = masterDup ? allItems.find(i => i.receive_id === masterDup.receive_id) : null;
          const isChassisBillCancelled = assocChassisBill && assocChassisBill.status === 'cancelled';
          const isMasterUnsold = masterDup && !masterDup.contract_no && !isChassisBillCancelled;
          if (isMasterUnsold) {
            error = 'เลขตัวถังซ้ำกับในสต็อกปัจจุบัน (ยังไม่ขาย)';
          }
        }
      }

      return {
        ...item, id: item.id || (Date.now() + idx),
        location: defaultLocation || item.location || '',
        tax_invoice_no: item.tax_invoice_no, tax_invoice_date: item.tax_invoice_date,
        importError: error
      };
    });

    setPreviewImportData({ items: previewItems, fileInfo });
  };

  const confirmImportExcel = () => {
    if (!previewImportData) return;
    const validItems = previewImportData.items.filter(i => !i.importError).map(i => {
      const { importError, ...rest } = i;
      return rest;
    });

    if (validItems.length > 0) {
      setVehicleList(prev => [...prev, ...validItems]);
      setImportedFile({ ...previewImportData.fileInfo, vehicleCount: validItems.length });
      Alert.success(`นำเข้าข้อมูลรถจำนวน ${validItems.length} รายการเรียบร้อยแล้ว`);
      setActiveTab('vehicle_list');
    }
    setPreviewImportData(null);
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

  const closePreviewModal = () => setPreviewImportData(null);

  const handleExportExcel = async () => {
    if (vehicleList.length === 0) {
      Alert.info('ไม่มีข้อมูล', 'กรุณาเพิ่มรายการชุดข้อมูลก่อนทำการส่งออก');
      return;
    }
    try {
      const dataToExport = vehicleList.map(v => ({
        ...v, receive_id: formData.receive_id, receive_date: formData.receive_date,
        branch_name: branches.find(b => b.og_branch_id === formData.branch_id)?.og_branch_name || '',
        condition: formData.condition || 'รถใหม่',
      }));
      exportToExcel(dataToExport, `stock_receive_${formData.receive_id || 'new'}.xlsx`);
    } catch (error) {
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถส่งออกข้อมูลได้');
    }
  };

  return {
    items: items || [], allItems: allItems || [], filteredItems: filteredItems || [],
    branches: branches || [], warehouses: warehouses || [], brands: brands || [], 
    models: models || [], colors: colors || [], userName,
    productGroupOptions, vehicleConditionOptions,
    currentBranch, isBranchLocked: !!currentBranch.branch_id,
    searchTerm, setSearchTerm, activeTab, setActiveTab, editingId,
    selectedReceiveId, setSelectedReceiveId, isFormOpen, setIsFormOpen,
    statusFilter, setStatusFilter, dateFilterVal, setDateFilterVal,
    modals, setModalOpen,
    formData, setFormData, vehicleList, setVehicleList,
    vehicleForm, setVehicleForm, editingVehicleId, setEditingVehicleId,
    receiveErrors, setReceiveErrors, importedFile, setImportedFile,
    chassisStatus, setChassisStatus, engineStatus, setEngineStatus,
    previewImportData,
    resetForm, handleEdit, handleDelete, handleCancelRequest, handleSave,
    handleImportExcel, confirmImportExcel, closePreviewModal, handleCancelImport,
    handleExportExcel, handleChassisBlur, handleEngineBlur,
    validateForm, onAddVehicle, fetchItems,
    isTransactionActive, setIsTransactionActive
  };
};
