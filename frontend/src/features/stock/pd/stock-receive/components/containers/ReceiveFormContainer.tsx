import { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';
import { useStStockReceive } from '@/regionAPI/st/st_stock_receive';
import type {
  StockReceiveFormData,
  ReceiveVehicleFormData,
  ReceiveVehicleItem,
  StockReceiveItem,
} from '@/regionAPI/st/st_stock_receive/types';
import { stockReceiveFormSchema } from '@/regionAPI/st/st_stock_receive/types';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/hook';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { trackChanges, createAuditEntry } from '@/features/stock/utils/auditLogger';
import { showVehicleConfirmAlert, type ConfirmHeaderField } from '@/utils/vehicleConfirmAlert.tsx';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { ScrollToTop, StepFormLayout } from '@/components';
import StockStickyFormHeader from '@/features/stock/components/StockStickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';
import { ModalFrame } from '@/components/ui/Modal';
import { TbBuildingWarehouse, TbInfoCircle, TbFileSpreadsheet, TbX, TbFileExcel, TbBarcode, TbSearch, TbList } from 'react-icons/tb';
import { VoidInformationBanner } from '@/features/stock/components';
import { Button } from '@/components';
import ReceiveTabContent, { type ImportedFileInfo } from '../form/ReceiveTabContent';
import VehicleTabContent from '../form/VehicleTabContent';
import ReceiveLookupModals from '../form/ReceiveLookupModals';
import VehicleListTable from '../form/VehicleListTable';
import VendorPage from '@/features/parameters/setup-company/vendor-companies/pages/VendorPage';
import ImportExcelModal from '../form/ImportExcelModal';
import { useVendorCompany } from '@/regionAPI';
import InlineCreateSelect from '@/components/forms/InlineCreateSelect';
import { BodyText } from '@/components/data-display/Typography';
import { usePresence, useGlobalPresence } from '@/regionAPI/presence/hook';
import InquiryButton from '@/components/forms/InquiryButton';
import { useOgBranch } from '@/regionAPI/og/og_branch/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/hook';
import { usePdProductTypeVehicle } from '@/regionAPI/pd/pd_product_type_vehicle/hook';
import { useChassisEngineValidation } from '../../lib/chassisEngineValidation';
import { useVehicleFormSync } from '../../lib/vehicleFormSync';
import {
  emptyVehicleForm,
  createReceiveFormWithUser,
  createVehicleFormWithUser,
} from '../../lib/receiveFormDefaults';

interface ModalsState {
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

type ReceiveFormErrors = {
  branch_id?: string;
  receive_date?: string;
  receive_id?: string;
  source_from?: string;
};

export default function ReceiveFormContainer() {
  const location = useLocation();
  const [filterInvoice, setFilterInvoice] = useState<string>('all');
  const [isVehicleListModalOpen, setIsVehicleListModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isNewCreditorModalOpen, setIsNewCreditorModalOpen] = useState(false);

  const { allItems, addItem, updateItem } = useStStockReceive();
  const { data: branches = [] } = useOgBranch();
  const { data: warehouses = [] } = useStWarehouses();
  const { data: brands = [] } = usePdProductBrand();
  const { data: models = [] } = usePdProductModel();
  const { data: colors = [] } = usePdProductColor();
  const { data: productTypes = [] } = usePdProductTypeVehicle();
  const { account } = useAuth();
  const { data: vendors } = useVendorCompany();

  const productTypeOptions = productTypes
    .filter((pt) => pt.is_active)
    .map((pt) => ({
      value: pt.code || '',
      label: pt.code ? `${pt.code} - ${pt.name}` : pt.name,
    }));

  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'ไม่ระบุ'
    : 'ไม่ระบุ';

  const [activeTab, setActiveTab] = useState<'receive' | 'vehicle_form' | 'vehicle_list' | 'accessories'>('receive');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [receiveErrors, setReceiveErrors] = useState<ReceiveFormErrors>({});

  const [modals, setModals] = useState<ModalsState>({
    branch: false,
    warehouse: false,
    creditor: false,
    invoice_issuer: false,
    brand: false,
    model: false,
    color: false,
    storage: false,
    vehicle: false,
  });

  const setModalOpen = (key: keyof ModalsState, isOpen: boolean) => {
    setModals((prev) => ({ ...prev, [key]: isOpen }));
  };

  const [formData, setFormData] = useState<StockReceiveFormData>(() => createReceiveFormWithUser(userName));
  const [originalData, setOriginalData] = useState<StockReceiveItem | null>(null);
  const [vehicleList, setVehicleList] = useState<ReceiveVehicleItem[]>([]);
  const [vehicleForm, setVehicleForm] = useState<ReceiveVehicleFormData>(() => createVehicleFormWithUser(userName));
  const [editingVehicleId, setEditingVehicleId] = useState<number | null>(null);

  const [importedFile, setImportedFile] = useState<ImportedFileInfo | null>(null);
  const [previewImportData, setPreviewImportData] = useState<{
    items: (ReceiveVehicleItem & { importError?: string })[];
    fileInfo: ImportedFileInfo;
  } | null>(null);

  const { vehicles: masterVehicles, refresh: refreshMasterVehicles } = useVehicleMaster();

  const {
    chassisStatus,
    setChassisStatus,
    engineStatus,
    setEngineStatus,
    handleChassisBlur,
    handleEngineBlur,
  } = useChassisEngineValidation({
    vehicleForm,
    vehicleList,
    editingVehicleId,
    masterVehicles,
    editingId,
    formDataReceiveId: formData.receive_id,
    allItems,
  });

  useVehicleFormSync({
    formData,
    vehicleForm,
    setVehicleForm,
    vehicleList,
    setVehicleList,
    editingVehicleId,
    isFormOpen,
    warehouses,
  });

  useEffect(() => {
    if (isFormOpen) {
      refreshMasterVehicles();
    }
  }, [isFormOpen, refreshMasterVehicles]);

  const { generateDocumentNumber } = useDocumentGenerator();

  useEffect(() => {
    if (isFormOpen && !editingId && !formData.receive_id && isTransactionActive) {
      const defaultBranchId = formData.branch_id || account?.branch_id || branches[0]?.og_branch_id;
      const branchInfo = branches.find((b) => b.og_branch_id === defaultBranchId);
      const branchCode = branchInfo?.og_branch_code || account?.branch_code || 'B01';
      const newId = generateDocumentNumber('SR');

      let defaultWarehouseId = 0;
      if (formData.condition === 'รถใหม่') {
        const wh = warehouses.find((w) => w.warehouse_name === 'คลังรถใหม่' && w.branch_code === branchCode);
        if (wh) defaultWarehouseId = wh.id;
      } else {
        const wh = warehouses.find((w) => w.warehouse_name === 'คลังมือสอง' && w.branch_code === branchCode);
        if (wh) defaultWarehouseId = wh.id;
      }

      setFormData((prev) => ({
        ...prev,
        receive_id: newId,
        branch_id: defaultBranchId || 0,
        warehouse_id: defaultWarehouseId,
        source_from: formData.condition === 'รถใหม่' ? 'พร้อมขาย' : prev.source_from,
      }));
    }
  }, [
    isFormOpen,
    editingId,
    formData.receive_id,
    isTransactionActive,
    formData.branch_id,
    branches,
    warehouses,
    formData.condition,
    account?.branch_id,
    account?.branch_code,
    generateDocumentNumber,
  ]);

  useEffect(() => {
    if (userName !== 'ไม่ระบุ' && !editingId) {
      setFormData((p) =>
        ['ไม่ระบุ', 'ผู้ดูแลระบบ'].includes(p.created_by ?? '') ? { ...p, created_by: userName } : p,
      );
      setVehicleForm((p) =>
        ['ไม่ระบุ', 'ผู้ดูแลระบบ'].includes(p.created_by ?? '') ? { ...p, created_by: userName } : p,
      );
    }
  }, [userName, editingId]);

  useEffect(() => {
    if (formData.supplier_id && formData.creditor_name && !formData.invoice_issuer_name) {
      setFormData((prev) => ({ ...prev, invoice_issuer_name: prev.creditor_name }));
    }
  }, [formData.supplier_id, formData.creditor_name, formData.invoice_issuer_name]);

  const validateForm = () => {
    const result = stockReceiveFormSchema.safeParse(formData);
    if (!result.success) {
      const errors: ReceiveFormErrors = {};
      result.error.issues.forEach((issue) => {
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

  const resetForm = useCallback(() => {
    setFormData(createReceiveFormWithUser(userName));
    setOriginalData(null);
    setIsTransactionActive(false);
    setVehicleList([]);
    setVehicleForm(createVehicleFormWithUser(userName));
    setEditingId(null);
    setEditingVehicleId(null);
    setReceiveErrors({});
    setImportedFile(null);
  }, [userName]);

  const handleEdit = (item: StockReceiveItem) => {
    setEditingId(item.id);
    setFormData({
      receive_id: item.receive_id,
      receive_date: item.receive_date,
      branch_id: item.branch_id || 0,
      supplier_id: item.supplier_id || '',
      creditor_name: item.creditor_name || '',
      delivery_no: item.delivery_no || '',
      delivery_date: item.delivery_date || '',
      warehouse_id: item.warehouse_id || 0,
      invoice_no: item.invoice_no ?? '',
      invoice_date: item.invoice_date ?? '',
      invoice_issuer_name: item.invoice_issuer_name ?? '',
      condition: item.condition,
      source_from: item.source_from || 'พร้อมขาย',
      status: item.status,
      remark: item.remark ?? '',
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

    const branchName = branches.find((b) => b.og_branch_id === formData.branch_id)?.og_branch_name || '-';
    const warehouseName = warehouses.find((w) => w.id === formData.warehouse_id)?.warehouse_name || '-';

    const headerFields: ConfirmHeaderField[] = [
      {
        label: 'เลขที่รับ',
        value:
          formData.receive_id ||
          '<span class="text-slate-400 font-normal italic">รอสร้างอัตโนมัติ</span>',
      },
      {
        label: 'ผู้บันทึก / วันที่บันทึก',
        value: `${formData.created_by || '-'} <span class="font-normal text-slate-500">(${formData.created_date || '-'})</span>`,
      },
      { label: 'สาขารับเข้า', value: branchName },
      { label: 'คลังสินค้า', value: warehouseName },
      {
        label: 'รหัส/ชื่อผู้จำหน่าย',
        value: `${formData.supplier_id ? `[${formData.supplier_id}] ` : ''}${formData.creditor_name || '-'}`,
      },
      { label: 'วันที่รับเข้า', value: formData.receive_date || '-' },
      {
        label: 'ใบส่งสินค้า / วันที่',
        value: `${formData.delivery_no || '-'} <span class="font-normal text-slate-500 text-[11px]">(${formData.delivery_date || '-'})</span>`,
      },
      {
        label: 'ใบกำกับภาษี / วันที่',
        value: `${formData.invoice_no || '-'} <span class="font-normal text-slate-500 text-[11px]">(${formData.invoice_date || '-'})</span>`,
      },
      { label: 'ผู้ออกใบกำกับภาษี', value: formData.invoice_issuer_name || '-' },
      { label: 'สภาพรถรับเข้า', value: formData.condition || '-' },
      { label: 'ประเภทที่มา', value: formData.source_from || '-' },
      { label: 'หมายเหตุ', value: formData.remark || '-' },
    ];

    const result = (await showVehicleConfirmAlert({
      headerFields,
      vehicleList: vehicleList as any,
      title: 'ตรวจสอบและยืนยันการบันทึก',
      headerTitle: 'บันทึกข้อมูลเอกสารรับสินค้า',
    })) as any;

    if (!result?.isConfirmed) return;

    const vehicleData: ReceiveVehicleFormData[] = vehicleList.map((v) => ({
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
      product_type: v.product_type ?? '',
    }));

    const finalFormData = { ...formData };
    if (!finalFormData.invoice_no?.trim()) {
      const sampleVehicle = vehicleData.find((v) => v.tax_invoice_no || v.invoice_no);
      if (sampleVehicle) {
        finalFormData.invoice_no = sampleVehicle.tax_invoice_no || sampleVehicle.invoice_no || '';
        finalFormData.invoice_date = sampleVehicle.tax_invoice_date || sampleVehicle.invoice_date || '';
        finalFormData.invoice_issuer_name =
          sampleVehicle.invoice_issuer_name || finalFormData.invoice_issuer_name || '';
      }
    }

    if (editingId) {
      const trackedFields = ['branch_id', 'warehouse_id', 'supplier_id', 'invoice_no', 'remark'];
      const changes = originalData ? trackChanges(originalData, finalFormData, trackedFields) : [];

      const auditLog = createAuditEntry({
        action_type: 'UPDATE',
        module_name: 'stock-receive',
        ref_no: finalFormData.receive_id,
        performed_by: userName,
        reason: 'แก้ไขข้อมูลใบรับสินค้า',
        changes,
      });
      console.log('[UPDATE AUDIT LOG]:', auditLog);

      updateItem(editingId, finalFormData, vehicleData);
    } else {
      const auditLog = createAuditEntry({
        action_type: 'CREATE',
        module_name: 'stock-receive',
        ref_no: finalFormData.receive_id,
        performed_by: userName,
        reason: `รับรถใหม่จำนวน ${vehicleData.length} คัน`,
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

    const isChassisDup = vehicleList.some(
      (v) =>
        v.chassis_no.toUpperCase() === chassis && (editingVehicleId !== null ? v.id !== editingVehicleId : true),
    );
    const isEngineDup = vehicleList.some(
      (v) => v.engine_no.toUpperCase() === engine && (editingVehicleId !== null ? v.id !== editingVehicleId : true),
    );

    if (isChassisDup) {
      Alert.error('เลขตัวถังซ้ำ', `มีเลขตัวถัง ${chassis} อยู่ในรายการรับเข้าหน้านี้แล้ว`);
      return;
    }
    if (isEngineDup) {
      Alert.error('เลขเครื่องซ้ำ', `มีเลขเครื่อง ${engine} อยู่ในรายการรับเข้าหน้านี้แล้ว`);
      return;
    }

    const existsInMaster = masterVehicles.find(
      (v) => v.chassis_no.toUpperCase() === chassis || v.engine_no?.toUpperCase() === engine,
    );

    if (existsInMaster && !editingId && !existsInMaster.contract_no) {
      const type = existsInMaster.chassis_no.toUpperCase() === chassis ? 'เลขตัวถัง' : 'เลขเครื่อง';
      const val = existsInMaster.chassis_no.toUpperCase() === chassis ? chassis : engine;
      Alert.error(`${type}มีในระบบแล้ว`, `${type} ${val} มีอยู่ในสต็อกหลักแล้วและยังไม่ได้ขาย`);
      return;
    }

    if (editingVehicleId !== null) {
      const newList = [...vehicleList];
      const idx = newList.findIndex((v) => v.id === editingVehicleId);
      if (idx !== -1) {
        newList[idx] = { ...vehicleForm, condition: formData.condition, id: editingVehicleId };
        setVehicleList(newList);
      }
      setEditingVehicleId(null);
    } else {
      setVehicleList((prev) => [...prev, { ...vehicleForm, id: Date.now(), condition: formData.condition }]);
    }

    const selectedWarehouse = warehouses.find((w) => w.id === formData.warehouse_id);
    const defaultLocation = selectedWarehouse
      ? selectedWarehouse.warehouse_code || selectedWarehouse.warehouse_name
      : '';

    setVehicleForm({
      ...emptyVehicleForm,
      created_by: userName,
      source_from: formData.source_from || 'พร้อมขาย',
      invoice_no: (formData.delivery_no || '').trim(),
      invoice_date: formData.delivery_date || '',
      invoice_issuer_name: formData.invoice_issuer_name || '',
      tax_invoice_no: formData.is_separate_invoice
        ? (formData.invoice_no || '').trim()
        : (formData.delivery_no || '').trim(),
      tax_invoice_date: formData.is_separate_invoice
        ? formData.invoice_date || ''
        : formData.delivery_date || '',
      location: defaultLocation || '',
    });
    setChassisStatus(null);
    setEngineStatus(null);
  };

  const handleImportExcel = (importedItems: ReceiveVehicleItem[], fileInfo: ImportedFileInfo) => {
    if (importedItems.length === 0) return;

    const selectedWarehouse = warehouses.find((w) => w.id === formData.warehouse_id);
    const defaultLocation = selectedWarehouse
      ? selectedWarehouse.warehouse_code || selectedWarehouse.warehouse_name
      : '';

    const previewItems = importedItems.map((item, idx) => {
      const chassis = (item.chassis_no || '').trim().toUpperCase();
      let error = '';

      if (!chassis) {
        error = 'ไม่มีเลขตัวถัง';
      } else {
        const isChassisDupInList = vehicleList.some((v) => v.chassis_no.toUpperCase() === chassis);
        if (isChassisDupInList) error = 'เลขตัวถังซ้ำกับในรายการที่คีย์อยู่';

        if (!error) {
          const masterDup = masterVehicles.find((mv) => mv.chassis_no.toUpperCase() === chassis);
          const assocChassisBill = masterDup ? allItems.find((i) => i.receive_id === masterDup.receive_id) : null;
          const isChassisBillCancelled = assocChassisBill && assocChassisBill.status === 'cancelled';
          const isMasterUnsold = masterDup && !masterDup.contract_no && !isChassisBillCancelled;
          if (isMasterUnsold) {
            error = 'เลขตัวถังซ้ำกับในสต็อกปัจจุบัน (ยังไม่ขาย)';
          }
        }
      }

      return {
        ...item,
        id: item.id || Date.now() + idx,
        location: defaultLocation || item.location || '',
        tax_invoice_no: item.tax_invoice_no,
        tax_invoice_date: item.tax_invoice_date,
        importError: error,
      };
    });

    setPreviewImportData({ items: previewItems, fileInfo });
  };

  const confirmImportExcel = () => {
    if (!previewImportData) return;
    const validItems = previewImportData.items
      .filter((i) => !i.importError)
      .map((i) => {
        const { importError, ...rest } = i;
        return rest;
      });

    if (validItems.length > 0) {
      setVehicleList((prev) => [...prev, ...validItems]);
      setImportedFile({ ...previewImportData.fileInfo, vehicleCount: validItems.length });
      Alert.success(`นำเข้าข้อมูลรถจำนวน ${validItems.length} รายการเรียบร้อยแล้ว`);
      setActiveTab('vehicle_list');
    }
    setPreviewImportData(null);
  };

  const handleCancelImport = () => {
    Alert.confirm('ยกเลิกไฟล์ Excel นี้?', 'รายการรถที่นำเข้าจากไฟล์นี้จะถูกลบออกทั้งหมด').then((r) => {
      if (r.isConfirmed) {
        setVehicleList([]);
        setImportedFile(null);
        Alert.toast('ยกเลิกไฟล์ Excel เรียบร้อย', 'success');
      }
    });
  };

  const closePreviewModal = () => setPreviewImportData(null);

  const handlePrintBarcode = () => {
    Alert.info('พิมพ์บาร์โค้ด', 'กำลังส่งข้อมูลไปที่เครื่องพิมพ์บาร์โค้ด...');
  };

  const { users: activeUsers, setMyStatus, myId } = usePresence(
    userName || 'พนักงาน',
    formData?.receive_id || 'stock-receive-new',
    account?.branch_name || 'Sunshine',
    account?.department || 'ไม่ระบุแผนก',
  );

  useEffect(() => {
    setMyStatus(isTransactionActive ? 'editing' : 'viewing');
  }, [isTransactionActive, setMyStatus]);

  const globalActive = useGlobalPresence();

  const isLockedByOthers = formData?.receive_id
    ? activeUsers.some((u) => u.id !== myId && u.status === 'editing')
    : false;

  useEffect(() => {
    if (isLockedByOthers && isTransactionActive) {
      Alert.warning('ไม่สามารถเข้าถึงได้', 'มีผู้ใช้งานคนอื่นกำลังใช้งานรายการนี้อยู่ กรุณารอสักครู่');
      resetForm();
      setIsTransactionActive(false);
      setActiveTab('receive');
    }
  }, [isLockedByOthers, isTransactionActive, resetForm, setActiveTab]);

  useEffect(() => {
    setIsFormOpen(true);
    if (location.state?.editItem) {
      handleEdit(location.state.editItem);
      window.history.replaceState({}, document.title);
    } else {
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      setIsTransactionActive(false);
      resetForm();
    },
    backUrl: '/stock/receive/history',
  });

  const handleEditVehicleFromList = (v: ReceiveVehicleItem) => {
    handleEditVehicle(v);
    setActiveTab('vehicle_form');
  };

  const handleNew = (isQuickAction = false) => {
    const startNew = () => {
      resetForm();
      setActiveTab('receive');
      setIsFormOpen(true);
      setIsTransactionActive(true);
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then(
        (result) => {
          if (result.isConfirmed) {
            resetForm();
            setIsTransactionActive(false);
            setActiveTab('receive');
          }
        },
      );
      return;
    }

    if (isQuickAction) {
      startNew();
      return;
    }

    startNew();
  };

  const activeBranches = branches
    .map((b: any) => ({
      id: b.og_branch_id,
      branch_code: b.og_branch_code,
      branch_name: b.og_branch_name,
      is_active: b.is_active,
    }))
    .filter((b: any) => b.is_active);

  const activeWarehouses = warehouses
    .map((w: any) => ({
      id: w.id,
      warehouse_code: w.warehouse_code,
      warehouse_name: w.warehouse_name,
      branch_id: branches.find((b: any) => b.og_branch_code === w.branch_code)?.og_branch_id,
      is_active: w.is_active,
    }))
    .filter((w: any) => w.is_active && (formData.branch_id === 0 || w.branch_id === formData.branch_id));

  const modelLookupData = models.map((m: any) => ({
    model_id: m.model_id,
    model_code: `M-${m.model_id}`,
    model_name: m.model_name,
    brand_name: brands.find((b: any) => b.id === m.brand_id)?.name ?? '',
  }));

  const creditorOptions = Array.from(
    new Map(
      [...(vendors || []), ...(allItems || [])]
        .filter(
          (i: any) => i.vendor_id || i.vendor_name || i.supplier_id || i.creditor_code || i.creditor_name,
        )
        .map((i: any) => [
          `${i.vendor_id || i.supplier_id || i.creditor_code}-${i.vendor_name || i.creditor_name}`,
          {
            id: i.vendor_id || i.supplier_id || i.creditor_code,
            supplier_id: String(i.vendor_id || i.supplier_id || i.creditor_code),
            creditor_code: String(i.vendor_id || i.supplier_id || i.creditor_code),
            creditor_name: i.vendor_name || i.creditor_name,
          },
        ]),
    ).values(),
  );

  const handleEditVehicle = (vehicle: ReceiveVehicleItem) => {
    setEditingVehicleId(vehicle.id);
    setVehicleForm({
      ...vehicle,
      license_plate: vehicle.license_plate ?? '',
      sub_model: vehicle.sub_model ?? '',
      type_code: vehicle.type_code ?? '',
      Tax_Expire_Dat: vehicle.Tax_Expire_Dat ?? '',
      receive_condition: vehicle.receive_condition ?? '',
      current_status: vehicle.current_status ?? '',
      source_from: vehicle.source_from ?? '',
      remark: vehicle.remark ?? '',
      created_by: vehicle.created_by ?? userName,
      created_date: vehicle.created_date ?? '',
      contract_no: vehicle.contract_no ?? '',
      cost_before_vat: vehicle.cost_before_vat ?? 0,
      cost_vat: vehicle.cost_vat ?? 0,
      cost_total: vehicle.cost_total ?? 0,
      repair_before_vat: vehicle.repair_before_vat ?? 0,
      repair_vat: vehicle.repair_vat ?? 0,
      repair_total: vehicle.repair_total ?? 0,
      total_before_vat: vehicle.total_before_vat ?? 0,
      total_vat: vehicle.total_vat ?? 0,
      total_cost: vehicle.total_cost ?? 0,
      tax_invoice_no: vehicle.tax_invoice_no ?? '',
      tax_invoice_date: vehicle.tax_invoice_date ?? '',
      transfer_no: vehicle.transfer_no ?? '',
      transfer_date: vehicle.transfer_date ?? '',
      credit_note_no: vehicle.credit_note_no ?? '',
      credit_note_date: vehicle.credit_note_date ?? '',
      product_type: vehicle.product_type ?? '',
    });
    setModalOpen('vehicle', true);
  };

  const formatMetaDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      return date.toLocaleString('th-TH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const inquiryColumns = [
    { key: 'receive_id', label: 'เลขที่รับ', width: '25%' },
    { key: 'receive_date', label: 'วันที่รับ', width: '20%' },
    { key: 'creditor_name', label: 'ผู้จำหน่าย/สาขา', width: '35%' },
    { key: 'status', label: 'สถานะ', width: '20%' },
  ];

  const handleSelectInquiry = (row: StockReceiveItem & { _originalStatus?: string }) => {
    const finalRow = { ...row };
    if (finalRow._originalStatus) {
      finalRow.status = finalRow._originalStatus as any;
      delete finalRow._originalStatus;
    }
    handleEdit(finalRow);
    setIsTransactionActive(true);
    setActiveTab('receive');
  };

  const stepItems = [
    {
      id: 'receive',
      title: 'ข้อมูลบิลรับสินค้า',
      subtitle: 'บันทึกรายละเอียดเอกสาร',
      isActive: activeTab === 'receive',
      onClick: () => setActiveTab('receive'),
    },
    {
      id: 'vehicle_form',
      title: 'บันทึกรายละเอียดรถ',
      subtitle: 'กรอกข้อมูลรถยนต์',
      isActive: activeTab === 'vehicle_form',
      onClick: () => setActiveTab('vehicle_form'),
    },
    {
      id: 'accessories',
      title: 'ของตกแต่งที่มากับรถ',
      subtitle: 'บันทึกของตกแต่ง',
      isActive: activeTab === 'accessories',
      onClick: () => setActiveTab('accessories'),
    },
  ];

  return (
    <StepFormLayout
      header={
        <StockStickyFormHeader
          title="บันทึกรับรถเข้าสต็อก"
          icon={TbBuildingWarehouse}
          topOffset="top-0"
          onBack={handleGoBack}
          notifySave={
            formData.status === 'pending'
              ? {
                  editingId,
                  onCancel: handleGoBack,
                  onSubmit: handleSave,
                  onBeforeSubmit: () => ({
                    'เลขที่รับรถ': formData.receive_id || 'สร้างใหม่อัตโนมัติ',
                    'วันที่รับรถ': formData.receive_date,
                    'ผู้จำหน่าย/เจ้าหนี้': formData.creditor_name || '-',
                    'เลขที่ใบส่งของ': formData.delivery_no || '-',
                    'วันที่ใบส่งของ': formData.delivery_date || '-',
                    'เลขที่ใบกำกับ/Invoice': formData.invoice_no || '-',
                    'วันที่ใบกำกับ/Invoice': formData.invoice_date || '-',
                    'ผู้ออกใบกำกับ': formData.invoice_issuer_name || '-',
                    'สภาพรถ':
                      formData.condition === 'new'
                        ? 'รถใหม่'
                        : formData.condition === 'used'
                          ? 'รถมือสอง'
                          : formData.condition || '-',
                    'แหล่งที่มา': formData.source_from || '-',
                    'หมายเหตุ': formData.remark || '-',
                    'จำนวนรถ': `${vehicleList?.length || 0} คัน`,
                  }),
                  formData,
                }
              : undefined
          }
          onNew={() => handleNew(true)}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          docNo={formData.receive_id || '--'}
          docLabel="Receive ID"
          saveLabel="บันทึกข้อมูล"
          newLabel="เพิ่มรายการใหม่"
          leftActions={
            <InquiryButton
              title="ค้นหาเอกสารรับรถ"
              columns={inquiryColumns}
              data={(allItems || []).map((item) => {
                const activeUsersOnItem = globalActive[item.receive_id] || [];
                const editingUser = activeUsersOnItem.find((u) => u.status === 'editing');

                let displayStatus =
                  item.status === 'pending'
                    ? 'รอดำเนินการ'
                    : item.status === 'received'
                      ? 'รับเข้าสต็อกแล้ว'
                      : item.status === 'cancelled'
                        ? 'ยกเลิก'
                        : item.status;

                if (editingUser) {
                  displayStatus = `กำลังแก้ไขโดย [${editingUser.name}]`;
                }

                return {
                  ...item,
                  _originalStatus: item.status,
                  status: displayStatus,
                };
              })}
              onSelect={handleSelectInquiry}
              lazy={false}
              customTrigger={(onClick) => (
                <Button variant="outline" onClick={onClick} icon={TbSearch}>
                  สอบถาม
                </Button>
              )}
            />
          }
          onCancel={handleGoBack}
          activeUsers={activeUsers}
        />
      }
    >
      <ImportExcelModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={(items, fileInfo) => handleImportExcel(items, fileInfo)}
      />
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
          <div className="flex-1">
            <LineTabs
              tabs={stepItems.map((s) => ({
                id: s.id,
                label: s.title,
                badge: s.id === 'vehicle_list' && vehicleList.length > 0 ? vehicleList.length : undefined,
              }))}
              activeTab={activeTab}
              onChange={(id) => setActiveTab(id as any)}
              className="!z-10 !static !border-none !px-0 !pt-0"
            />
          </div>
          <div className="flex items-center gap-3 pl-4 py-2 shrink-0 border-l border-zinc-100">
            {!(formData.branch_id && formData.receive_date && formData.source_from) &&
              formData.status === 'pending' && (
                <div className="flex items-start gap-1.5 text-amber-600 bg-amber-50/50 border border-amber-100 rounded-lg px-2.5 py-1.5">
                  <TbInfoCircle size={14} className="shrink-0 mt-0.5" />
                  <BodyText as="span" className="text-[11px] font-medium leading-tight">
                    เลือกสาขาและประเภทก่อนนำเข้า Excel
                  </BodyText>
                </div>
              )}

            <Button
              variant="dark"
              icon={TbList}
              onClick={() => setIsVehicleListModalOpen(true)}
              className="h-8 text-xs px-3 font-semibold shadow-sm"
            >
              รายการรับรถ ({vehicleList.length})
            </Button>

            <Button
              icon={TbFileExcel}
              onClick={() => setIsImportModalOpen(true)}
              disabled={
                !(formData.branch_id && formData.receive_date && formData.source_from) ||
                formData.status !== 'pending'
              }
              className="h-8 text-xs bg-emerald-600 text-white hover:bg-emerald-500 border-none transition-colors shadow-sm"
            >
              นำเข้า Excel
            </Button>
            {formData.status === 'received' && (
              <Button
                variant="outline"
                icon={TbBarcode}
                onClick={handlePrintBarcode}
                className="h-8 text-xs border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                พิมพ์บาร์โค้ด
              </Button>
            )}
            {(editingId || formData.receive_id) && (
              <BodyText
                as="span"
                className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic whitespace-nowrap"
              >
                ข้อมูลใบรับ : {formData.receive_id}
              </BodyText>
            )}
          </div>
        </div>

        <div className="p-4">
          <div className="min-h-[500px]">
            {importedFile && (
              <div className="flex items-center gap-4 bg-primary-500 text-white rounded-2xl px-6 py-4 mb-6 shadow-lg shadow-primary-200/40 animate-in slide-in-from-top duration-300">
                <div className="p-2 bg-white/20 rounded-xl shrink-0">
                  <TbFileSpreadsheet size={22} />
                </div>
                <div className="flex-1 min-w-0">
                  <BodyText as="p" className="text-xs font-medium uppercase tracking-widest opacity-80 leading-none text-white">
                    ไฟล์ที่นำเข้า
                  </BodyText>
                  <BodyText as="p" className="text-base font-medium leading-tight mt-0.5 truncate text-white">
                    {importedFile.fileName}
                  </BodyText>
                </div>
                <div className="text-center px-5 border-x border-white/20">
                  <BodyText as="p" className="text-xs font-medium uppercase tracking-widest opacity-80 leading-none text-white">
                    จำนวนรถรวม
                  </BodyText>
                  <BodyText as="p" className="text-base font-medium leading-tight mt-0.5 text-white">
                    {importedFile.vehicleCount}{' '}
                    <BodyText as="span" className="text-sm font-medium opacity-80 text-white">
                      คัน
                    </BodyText>
                  </BodyText>
                </div>
                <div className="text-center px-5 border-r border-white/20">
                  <BodyText as="p" className="text-xs font-medium uppercase tracking-widest opacity-80 leading-none text-white">
                    นำเข้าตามสถานะ
                  </BodyText>
                  <BodyText as="p" className="text-base font-medium leading-tight mt-0.5 text-white">
                    {formData.source_from || '-'}
                  </BodyText>
                </div>
                {formData.status === 'pending' && (
                  <button
                    type="button"
                    onClick={handleCancelImport}
                    className="shrink-0 flex items-center gap-2 px-4 py-2 bg-white/15 hover:bg-white/25 border border-white/30 rounded-xl text-sm font-bold transition-all active:scale-95 text-white"
                  >
                    <TbX size={16} />
                    ยกเลิก Excel นี้
                  </button>
                )}
              </div>
            )}

            {formData.status === 'cancelled' && (
              <div className="mb-6">
                <VoidInformationBanner
                  reason={formData.cancel_reason}
                  cancelledBy={formData.cancelled_by}
                  recordDate={formData.cancelled_date}
                />
              </div>
            )}

            {activeTab === 'receive' ? (
              <ReceiveTabContent
                formData={formData}
                setFormData={setFormData}
                activeBranches={activeBranches}
                activeWarehouses={activeWarehouses}
                creditorOptions={creditorOptions}
                productGroupOptions={productTypeOptions}
                onOpenBranchModal={() => setModalOpen('branch', true)}
                onOpenCreditorModal={() => setModalOpen('creditor', true)}
                onOpenInvoiceIssuerModal={() => setModalOpen('invoice_issuer', true)}
                onOpenWarehouseModal={() => setModalOpen('warehouse', true)}
                errors={receiveErrors}
                onClearError={(field: string) => setReceiveErrors((prev) => ({ ...prev, [field]: undefined }))}
                isReadOnly={formData.status !== 'pending'}
                existingItems={allItems
                  .filter((i) => i.status !== 'cancelled')
                  .flatMap((i) => {
                    const invoices = [];
                    if (i.invoice_no) invoices.push({ id: i.id, invoice_no: i.invoice_no, ref_id: i.receive_id });
                    i.vehicles.forEach((v) => {
                      const vInv = v.invoice_no || v.tax_invoice_no;
                      if (vInv && vInv !== i.invoice_no) {
                        invoices.push({ id: i.id, invoice_no: vInv, ref_id: i.receive_id });
                      }
                    });
                    return invoices;
                  })}
                editingItemId={editingId}
                onOpenNewCreditor={() => setIsNewCreditorModalOpen(true)}
              />
            ) : activeTab === 'vehicle_form' || activeTab === 'vehicle_list' ? (
              <VehicleTabContent
                brands={brands}
                models={modelLookupData}
                colors={colors}
                storages={activeWarehouses}
                productTypeOptions={productTypeOptions}
                activeTab={activeTab}
                receiveCondition={formData.condition}
                vehicleForm={vehicleForm}
                setVehicleForm={setVehicleForm}
                vehicleList={vehicleList}
                editingVehicleId={editingVehicleId}
                isReadOnly={formData.status !== 'pending'}
                onOpenBrandModal={() => setModalOpen('brand', true)}
                onOpenModelModal={() => setModalOpen('model', true)}
                onOpenColorModal={() => setModalOpen('color', true)}
                onOpenStorageModal={() => setModalOpen('storage', true)}
                onOpenInvoiceIssuerModal={() => setModalOpen('invoice_issuer', true)}
                onChassisBlur={handleChassisBlur}
                chassisStatus={chassisStatus}
                onEngineBlur={handleEngineBlur}
                engineStatus={engineStatus}
                onAddVehicle={onAddVehicle}
                onEditVehicle={(v) => {
                  handleEditVehicleFromList(v);
                }}
                onDeleteVehicle={(id: number) => setVehicleList((prev) => prev.filter((v) => v.id !== id))}
                onCancelEditVehicle={() => {
                  setEditingVehicleId(null);
                  setVehicleForm((prev) => ({ ...prev, chassis_no: '', engine_no: '', license_plate: '' }));
                }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-10 bg-slate-50 border border-slate-200 rounded-xl">
                <BodyText as="h3" className="text-lg font-bold text-slate-700">
                  หน้าของตกแต่งที่มากับรถ
                </BodyText>
                <BodyText as="p" className="text-sm text-slate-500 mt-2">
                  กำลังอยู่ในระหว่างการพัฒนา
                </BodyText>
              </div>
            )}

            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 mt-6 shadow-sm">
              <div className="flex flex-col">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">ผู้บันทึกรายการ</span>
                <span className="text-sm font-bold text-slate-700">{formData.created_by || userName || '-'}</span>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="flex flex-col">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">วันที่/เวลาบันทึก</span>
                <span className="text-sm font-bold text-slate-700">{formatMetaDate(formData.created_date) || '-'}</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      <ReceiveLookupModals
        branchModalOpen={modals.branch}
        onCloseBranch={() => setModalOpen('branch', false)}
        activeBranches={activeBranches}
        onSelectBranch={(row) => {
          setFormData((p) => ({ ...p, branch_id: Number(row.id), warehouse_id: 0 }));
          setModalOpen('branch', false);
        }}
        warehouseModalOpen={modals.warehouse}
        onCloseWarehouse={() => setModalOpen('warehouse', false)}
        activeWarehouses={activeWarehouses}
        onSelectWarehouse={(row) => {
          setFormData((p) => ({ ...p, warehouse_id: Number(row.id) }));
          setModalOpen('warehouse', false);
        }}
        creditorOptions={creditorOptions}
        creditorModalOpen={modals.creditor}
        onCloseCreditor={() => setModalOpen('creditor', false)}
        onSelectCreditor={(row) => {
          setFormData((p) => ({
            ...p,
            supplier_id: String(row.creditor_code ?? row.supplier_id ?? ''),
            creditor_name: String(row.creditor_name ?? ''),
          }));
          setModalOpen('creditor', false);
        }}
        onAddNewCreditor={() => {
          setModalOpen('creditor', false);
          setIsNewCreditorModalOpen(true);
        }}
        invoiceIssuerModalOpen={modals.invoice_issuer}
        onCloseInvoiceIssuer={() => setModalOpen('invoice_issuer', false)}
        onSelectInvoiceIssuer={(row) => {
          if (activeTab === 'receive') {
            setFormData((p) => ({ ...p, invoice_issuer_name: String(row.creditor_name ?? '') }));
          } else {
            setVehicleForm((p) => ({ ...p, invoice_issuer_name: String(row.creditor_name ?? '') }));
          }
          setModalOpen('invoice_issuer', false);
        }}
        brandModalOpen={modals.brand}
        onCloseBrand={() => setModalOpen('brand', false)}
        brands={brands}
        onSelectBrand={(row) => {
          setVehicleForm((p) => ({ ...p, brand: String(row.brand_name ?? row.brand_code ?? '') }));
          setModalOpen('brand', false);
        }}
        modelModalOpen={modals.model}
        onCloseModel={() => setModalOpen('model', false)}
        modelLookupData={modelLookupData}
        selectedBrand={vehicleForm.brand}
        onSelectModel={(row) => {
          setVehicleForm((p) => ({
            ...p,
            model_desc: String(row.model_name ?? row.model_code ?? ''),
            type_code: String(row.model_code ?? ''),
          }));
          setModalOpen('model', false);
        }}
        colorModalOpen={modals.color}
        onCloseColor={() => setModalOpen('color', false)}
        colors={colors}
        onSelectColor={(row) => {
          setVehicleForm((p) => ({ ...p, color: String(row.color_name ?? row.color_code ?? '') }));
          setModalOpen('color', false);
        }}
        storageModalOpen={modals.storage}
        onCloseStorage={() => setModalOpen('storage', false)}
        onSelectStorage={(row) => {
          setVehicleForm((p) => ({ ...p, location: String(row.warehouse_code ?? row.warehouse_name ?? '') }));
          setModalOpen('storage', false);
        }}
      />
      {previewImportData && (
        <ModalFrame
          title="ตัวอย่างข้อมูลนำเข้า (Preview)"
          subtitle={`พบรถทั้งหมด ${previewImportData.items.length} คัน จากไฟล์ ${previewImportData.fileInfo.fileName}`}
          onClose={closePreviewModal}
          maxWidth="7xl"
          headerContent={
            <div className="flex items-center gap-3 text-sm mr-4">
              <label className="font-semibold text-slate-700 whitespace-nowrap">กรองเลขใบกำกับ:</label>
              <div className="w-56">
                <InlineCreateSelect
                  placeholder="พิมพ์ค้นหาใบกำกับ..."
                  options={[
                    { value: 'all', label: 'แสดงทั้งหมด' },
                    ...Array.from(
                      new Set(
                        previewImportData.items.map((i) => i.tax_invoice_no || i.invoice_no || 'ไม่ระบุเลขใบกำกับ'),
                      ),
                    ).map((inv) => ({
                      value: inv,
                      label: inv,
                    })),
                  ]}
                  value={filterInvoice}
                  onChange={(val) => setFilterInvoice(String(val))}
                  noCreate={true}
                />
              </div>
            </div>
          }
          footerContent={
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={closePreviewModal}>
                ยกเลิก
              </Button>
              <Button
                variant="primary"
                onClick={confirmImportExcel}
                disabled={
                  previewImportData.items.some((i: any) => i.importError) || previewImportData.items.length === 0
                }
              >
                ยืนยันนำเข้ารถ {previewImportData.items.filter((i: any) => !i.importError).length} คัน
              </Button>
            </div>
          }
        >
          <div className="p-2 sm:p-4 flex flex-col gap-4">
            <div className="overflow-x-auto border border-zinc-300 bg-white relative w-full">
              <table className="w-full text-[13px] text-left border-collapse" style={{ minWidth: 'max-content' }}>
                <thead className="bg-[#f3f4f6] text-zinc-700 font-semibold sticky top-0 z-10 shadow-sm outline outline-1 outline-zinc-300">
                  <tr>
                    <th className="px-3 py-2 border border-zinc-300 text-center bg-[#e5e7eb]">#</th>
                    <th className="px-3 py-2 border border-zinc-300 bg-[#e5e7eb]">เลขที่รับ</th>
                    <th className="px-3 py-2 border border-zinc-300 bg-[#e5e7eb]">เลขที่ Invoice</th>
                    <th className="px-3 py-2 border border-zinc-300 bg-[#e5e7eb]">เลขใบกำกับ</th>
                    <th className="px-3 py-2 border border-zinc-300 bg-[#e5e7eb]">เลขตัวถัง</th>
                    <th className="px-3 py-2 border border-zinc-300 bg-[#e5e7eb]">เลขเครื่อง</th>
                    <th className="px-3 py-2 border border-zinc-300 bg-[#e5e7eb]">ยี่ห้อ/รุ่น</th>
                    <th className="px-3 py-2 border border-zinc-300 bg-[#e5e7eb]">แบบ</th>
                    <th className="px-3 py-2 border border-zinc-300 bg-[#e5e7eb]">สี</th>
                    <th className="px-3 py-2 border border-zinc-300 bg-[#e5e7eb]">สถานะตรวจพบ</th>
                  </tr>
                </thead>
                <tbody>
                  {previewImportData.items
                    .filter((item) => {
                      if (filterInvoice === 'all') return true;
                      const key = item.tax_invoice_no || item.invoice_no || 'ไม่ระบุเลขใบกำกับ';
                      return key === filterInvoice;
                    })
                    .map((item, idx) => (
                      <tr
                        key={idx}
                        className={item.importError ? 'bg-red-50 hover:bg-red-100' : 'hover:bg-[#f1f5f9]'}
                      >
                        <td className="px-3 py-1.5 border border-zinc-300 text-zinc-500 text-center bg-[#f9fafb]">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-1.5 border border-zinc-300 text-zinc-600">
                          {formData.receive_id || 'รอสร้าง'}
                        </td>
                        <td className="px-3 py-1.5 border border-zinc-300 font-medium">{item.invoice_no || '-'}</td>
                        <td className="px-3 py-1.5 border border-zinc-300 font-semibold text-indigo-700">
                          {item.tax_invoice_no || '-'}
                        </td>
                        <td className="px-3 py-1.5 border border-zinc-300 font-medium">{item.chassis_no || '-'}</td>
                        <td className="px-3 py-1.5 border border-zinc-300">{item.engine_no || '-'}</td>
                        <td className="px-3 py-1.5 border border-zinc-300">
                          {item.brand} {item.model_desc}
                        </td>
                        <td className="px-3 py-1.5 border border-zinc-300">{item.type_code || item.sub_model || '-'}</td>
                        <td className="px-3 py-1.5 border border-zinc-300">{item.color}</td>
                        <td className="px-3 py-1.5 border border-zinc-300">
                          {item.importError ? (
                            <span className="text-red-600 font-bold flex items-center gap-1">❌ {item.importError}</span>
                          ) : (
                            <span className="text-green-600 font-bold flex items-center gap-1">✅ พร้อมนำเข้า</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  {previewImportData.items.filter((item) => {
                    if (filterInvoice === 'all') return true;
                    const key = item.tax_invoice_no || item.invoice_no || 'ไม่ระบุเลขใบกำกับ';
                    return key === filterInvoice;
                  }).length === 0 && (
                    <tr>
                      <td colSpan={10} className="px-4 py-8 text-center text-zinc-500 border border-zinc-300">
                        ไม่พบข้อมูลสำหรับเลขใบกำกับนี้
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </ModalFrame>
      )}

      {isNewCreditorModalOpen && (
        <ModalFrame
          onClose={() => setIsNewCreditorModalOpen(false)}
          title="จัดการข้อมูลเจ้าหนี้ (Creditor Setup)"
          maxWidth="6xl"
        >
          <div className="w-full flex flex-col p-4 sm:p-6 overflow-x-hidden">
            <VendorPage />
          </div>
        </ModalFrame>
      )}

      {isVehicleListModalOpen && (
        <ModalFrame title="รายการรับรถ" maxWidth="8xl" onClose={() => setIsVehicleListModalOpen(false)}>
          <div className="-mt-4 p-1">
            <VehicleListTable
              vehicleList={vehicleList}
              editingVehicleId={editingVehicleId}
              onEditVehicle={(v) => {
                setEditingVehicleId(v.id!);
                setVehicleForm(v as any);
                setActiveTab('vehicle_form');
                setIsVehicleListModalOpen(false);
              }}
              onDeleteVehicle={(id) => setVehicleList((prev) => prev.filter((v) => v.id !== id))}
              isReadOnly={formData.status !== 'pending'}
              isModal={true}
            />
          </div>
        </ModalFrame>
      )}

      <ScrollToTop />
    </StepFormLayout>
  );
}
