import React, { useState } from 'react';
import { TbBuildingWarehouse, TbFileSpreadsheet, TbX, TbInfoCircle, TbFolder, TbCalendar, TbFileImport, TbPlus, TbUserPlus } from 'react-icons/tb';
import { FormSection, FormField, Button, PageTitle, DashboardGridLayout, DashboardGridColumn } from '@/components';
import { DatePicker, SegmentedControl } from '@/components/forms';
import { ModalFrame } from '@/components/ui/Modal';
import VendorPage from '@/features/parameters/setup-company/vendor-companies/pages/VendorPage';
import type { StockReceiveFormData, ReceiveVehicleItem } from '../types';

type BranchOption = { id: number; branch_code?: string; branch_name: string; is_active?: boolean; };
type WarehouseOption = { id: number; warehouse_code?: string; warehouse_name: string; branch_id?: number; is_active?: boolean; };
type CreditorOption = { supplier_id: string; creditor_name: string; };
type ReceiveFormErrors = { branch_id?: string; receive_date?: string; receive_id?: string; source_from?: string; };

import type { Dispatch, SetStateAction } from 'react';

/** ข้อมูลไฟล์ Excel ที่ import เข้ามา */
export type ImportedFileInfo = {
  fileName: string;
  vehicleCount: number;
};

type Props = {
  formData: StockReceiveFormData;
  setFormData: Dispatch<SetStateAction<StockReceiveFormData>>;
  activeBranches: BranchOption[];
  activeWarehouses: WarehouseOption[];
  creditorOptions: CreditorOption[];
  onOpenBranchModal: () => void;
  onOpenWarehouseModal: () => void;
  errors: ReceiveFormErrors;
  onOpenCreditorModal: () => void;
  onClearError: (field: keyof ReceiveFormErrors) => void;
  onImportExcel: (items: ReceiveVehicleItem[], fileInfo: ImportedFileInfo) => void;
  onCancelImport: () => void;
  importedFile: ImportedFileInfo | null;
  existingItems?: { id: number; invoice_no?: string; ref_id?: string; }[];
  editingItemId?: number | null;
  isReadOnly?: boolean;
};

// ── Helper ──
const formatDisplayDate = (dateStr: string) => {
  if (!dateStr || dateStr === '-') return '';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  } catch {
    return dateStr;
  }
};


const sourceOptions = [
  { value: '', label: '-- โปรดเลือกประเภท --' },
  { value: 'พร้อมขาย', label: 'พร้อมขาย' },
  { value: 'รับเทิร์น', label: 'รับเทิร์น' },
  { value: 'ประมูล', label: 'ประมูล' },
  { value: 'รับซื้อ', label: 'รับซื้อ' },
  { value: 'รถคืน', label: 'รถคืน' }
];

const ReceiveTabContent = ({
  formData, setFormData, activeBranches, activeWarehouses, creditorOptions,
  onOpenBranchModal, onOpenWarehouseModal, errors,
  onOpenCreditorModal, onClearError, onImportExcel, onCancelImport, importedFile,
  existingItems = [], editingItemId,
  isReadOnly = false,
}: Props) => {

  // ── ตรวจสอบว่ากรอก Header ครบพอจะ Import ได้ยัง ──
  const isHeaderReady = formData.branch_id !== 0 && !!(formData.source_from || '').trim();

  // ── Invoice No ซ้ำ ──
  const [invoiceDuplicate, setInvoiceDuplicate] = useState<string | null>(null);
  const handleInvoiceBlur = () => {
    const inv = (formData.invoice_no || '').trim();
    if (!inv) { setInvoiceDuplicate(null); return; }

    // Requirement #9: อนุญาตให้ซ้ำได้เฉพาะกรณีที่มีเครื่องหมาย - หรือ / ต่อท้ายเท่านั้น
    // ถ้าไม่มีเครื่องหมายพิเศษเหล่านี้ ให้เช็คซ้ำตามปกติ
    const hasSpecialChar = inv.endsWith('-') || inv.endsWith('/');

    if (hasSpecialChar) {
      setInvoiceDuplicate(null); // อนุญาต
      return;
    }

    const match = existingItems.find(i =>
      i.id !== (editingItemId ?? -1) &&
      (i.invoice_no || '').trim().toLowerCase() === inv.toLowerCase()
    );
    let duplicateMsg: string | null = null;
    if (match) {
      if (match.ref_id) duplicateMsg = `${match.invoice_no ?? ''} (ในใบรับ ${match.ref_id})`;
      else duplicateMsg = match.invoice_no ?? null;
    }
    setInvoiceDuplicate(duplicateMsg);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { importFromExcel } = await import('@/features/stock/utils/excelUtils');
      const items = await importFromExcel(file);
      const fileInfo: ImportedFileInfo = { fileName: file.name, vehicleCount: items.length };
      onImportExcel(items, fileInfo);
      e.target.value = '';
    } catch {
      alert('ไม่สามารถนำเข้าข้อมูลได้ กรุณาตรวจสอบไฟล์ Excel อีกครั้ง');
    }
  };

  const hasCreditorMatch = !(formData.supplier_id || '').trim() || creditorOptions.some(
    (c) => (c.supplier_id || '').toLowerCase() === (formData.supplier_id || '').trim().toLowerCase()
  );

  const currentBranch = activeBranches.find((b) => b.id === formData.branch_id);
  const branchValue = currentBranch ? `[${currentBranch.branch_code}] ${currentBranch.branch_name}` : '';

  const currentWarehouse = activeWarehouses.find((w) => w.id === formData.warehouse_id);
  const warehouseValue = currentWarehouse ? `[${currentWarehouse.warehouse_code}] ${currentWarehouse.warehouse_name}` : '';

  let supplierValue = '';
  if (formData.supplier_id) {
    supplierValue = formData.creditor_name ? `[${formData.supplier_id}] ${formData.creditor_name}` : formData.supplier_id;
  }

  const [isNewCreditorModalOpen, setIsNewCreditorModalOpen] = useState(false);
  const [newCreditorName, setNewCreditorName] = useState('');

  const handleSaveNewCreditor = () => {
    if (!newCreditorName) return;
    alert(`บันทึกข้อมูลผู้จำหน่ายใหม่: ${newCreditorName} เรียบร้อยแล้ว (จำลอง)`);
    setIsNewCreditorModalOpen(false);
    setNewCreditorName('');
  };

  return (
    <div className="bg-transparent flex flex-col gap-6">

      <div className="relative z-10">
          {/* Header Area */}
          <div className={`pt-4 ${isReadOnly ? 'pointer-events-none' : ''}`}>
            
            {/* Dashboard 3-Column Layout */}
            <DashboardGridLayout>
              
              {/* Column 1: ข้อมูลทั่วไป (General Info) */}
              <DashboardGridColumn title="ข้อมูลทั่วไป">
                  <FormField label="เลขที่ใบรับ">
                    <input
                      type="text"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-semibold cursor-default select-none"
                      value={formData.receive_id || 'ระบบจะรันเลขให้อัตโนมัติ'}
                      readOnly
                    />
                  </FormField>

                  <FormField label="วันที่รับรถ" required error={errors.receive_date}>
                    <DatePicker
                      value={formData.receive_date || ''}
                      onChange={(val: string) => {
                        setFormData((p) => ({ ...p, receive_date: val }));
                        onClearError('receive_date');
                      }}
                      disabled={isReadOnly}
                    />
                  </FormField>

                  <FormField label="ประเภทรถ">
                    <SegmentedControl<string>
                      options={[
                        { value: 'รถใหม่', label: 'รถใหม่' },
                        { value: 'รถมือสอง', label: 'รถมือสอง' },
                      ]}
                      value={formData.condition || 'รถใหม่'}
                      onChange={(val) => setFormData((p) => ({ ...p, condition: val }))}
                    />
                  </FormField>

                  <FormField label="สาขาที่รับ" required error={errors.branch_id}>
                    <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                      <input
                        type="text"
                        readOnly
                        value={branchValue}
                        placeholder="เลือกสาขาที่รับรถ..."
                        onClick={onOpenBranchModal}
                        className="w-full px-3 py-2 text-sm font-semibold outline-none cursor-pointer bg-white"
                      />
                      <button
                        type="button"
                        onClick={onOpenBranchModal}
                        className="w-10 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600 transition-colors"
                      >
                        <TbFolder size={16} />
                      </button>
                    </div>
                  </FormField>

                  <FormField label="คลังสินค้า">
                    <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                      <input
                        type="text"
                        readOnly
                        disabled={formData.branch_id === 0}
                        value={warehouseValue}
                        placeholder="เลือกคลังสินค้า..."
                        onClick={formData.branch_id === 0 ? undefined : onOpenWarehouseModal}
                        className={`w-full px-3 py-2 text-sm font-semibold outline-none bg-white ${formData.branch_id === 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      />
                      <button
                        type="button"
                        disabled={formData.branch_id === 0}
                        onClick={onOpenWarehouseModal}
                        className={`w-10 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600 transition-colors ${formData.branch_id === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <TbFolder size={16} />
                      </button>
                    </div>
                  </FormField>

                  <FormField label="ประเภทที่มา" required error={errors.source_from}>
                      <select
                      value={formData.source_from || ''}
                      onChange={(e) => {
                        setFormData({ ...formData, source_from: e.target.value });
                        onClearError('source_from');
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 outline-none transition-all text-sm font-semibold bg-white cursor-pointer"
                    >
                      {sourceOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </FormField>
              </DashboardGridColumn>

              {/* Column 2: ข้อมูลเอกสารอ้างอิง (Reference Docs & Vendor) */}
              <DashboardGridColumn title="ผู้จำหน่ายและอ้างอิง">
                  <FormField 
                    label="รหัสเจ้าหนี้ / ผู้จำหน่าย" 
                    error={hasCreditorMatch ? undefined : '⚠️ ไม่พบข้อมูลเจ้าหนี้'}
                    labelRight={
                      <button
                        type="button"
                        onClick={() => setIsNewCreditorModalOpen(true)}
                        className="flex items-center gap-1 text-[10px] font-bold text-orange-500 hover:text-orange-600 bg-orange-50 hover:bg-orange-100 px-2 py-0.5 rounded transition-colors"
                        title="เพิ่มข้อมูลผู้จำหน่ายใหม่"
                      >
                        <TbPlus size={12} /> เพิ่มผู้จำหน่ายใหม่
                      </button>
                    }
                  >
                    <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                      <input
                        type="text"
                        value={supplierValue}
                        placeholder="ค้นหารหัสเจ้าหนี้..."
                        onChange={(e) => {
                          const code = e.target.value;
                          const matched = creditorOptions.find(c => (c.supplier_id || '').toLowerCase() === (code || '').trim().toLowerCase());
                          setFormData(p => ({ ...p, supplier_id: code, creditor_name: matched?.creditor_name ?? p.creditor_name }));
                        }}
                        className="w-full px-3 py-2 text-sm font-semibold outline-none bg-white"
                      />
                      <button
                        type="button"
                        onClick={onOpenCreditorModal}
                        className="w-10 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600 transition-colors"
                      >
                        <TbFolder size={16} />
                      </button>
                    </div>
                  </FormField>

                  <FormField label="ผู้ผลิตรถ (VENDOR)">
                    <input
                      type="text"
                      value={formData.creditor_name}
                      onChange={(e) => setFormData((p) => ({ ...p, creditor_name: e.target.value }))}
                      placeholder="ระบุชื่อผู้ผลิตรถ..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 outline-none transition-all text-sm font-semibold bg-white"
                    />
                  </FormField>

                  <div className="pt-2">
                    <div className="h-px w-full bg-slate-100 mb-2"></div>
                  </div>

                  <FormField label="เลขที่ใบส่งรถ / ใบส่งของ">
                    <input
                      type="text"
                      value={formData.delivery_no}
                      onChange={(e) => setFormData((p) => ({ ...p, delivery_no: e.target.value }))}
                      placeholder="ระบุเลขที่ใบส่งรถ..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 outline-none transition-all text-sm font-semibold bg-white"
                    />
                  </FormField>

                  <FormField label="วันที่ส่งของ">
                    <DatePicker
                      value={formData.delivery_date || ''}
                      onChange={(val: string) => setFormData((p) => ({ ...p, delivery_date: val }))}
                      disabled={isReadOnly}
                    />
                  </FormField>
                  
                  <FormField label="หมายเหตุ">
                    <textarea
                      value={formData.remark || ''}
                      onChange={(e) => setFormData((p) => ({ ...p, remark: e.target.value }))}
                      placeholder="ระบุหมายเหตุ..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 outline-none transition-all text-sm font-semibold bg-white resize-none h-20"
                    />
                  </FormField>
              </DashboardGridColumn>

              {/* Column 3: ข้อมูลภาษี (Tax & Extras) */}
              <DashboardGridColumn title="ข้อมูลใบกำกับภาษี" titleColor="text-orange-600">
                  <FormField label="เลขที่ใบกำกับภาษี" error={invoiceDuplicate ? `⚠️ เลขใบกำกับ ${invoiceDuplicate} ซ้ำ` : undefined}>
                    <input
                      type="text"
                      value={formData.invoice_no}
                      onChange={(e) => { setFormData((p) => ({ ...p, invoice_no: e.target.value })); setInvoiceDuplicate(null); }}
                      onBlur={handleInvoiceBlur}
                      placeholder="ระบุเลขที่ใบกำกับภาษี..."
                      disabled={isReadOnly}
                      className="w-full px-3 py-2 rounded-lg border border-orange-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 outline-none transition-all text-sm font-semibold bg-white uppercase shadow-inner shadow-orange-50/50"
                    />
                  </FormField>

                  <FormField label="วันที่ใบกำกับภาษี">
                    <DatePicker
                      value={formData.invoice_date || ''}
                      onChange={(val: string) => setFormData((p) => ({ ...p, invoice_date: val }))}
                      disabled={isReadOnly}
                    />
                  </FormField>

                  <FormField label="ผู้ออกใบกำกับภาษี">
                    <input
                      type="text"
                      value={formData.invoice_issuer_name}
                      onChange={(e) => setFormData((p) => ({ ...p, invoice_issuer_name: e.target.value }))}
                      placeholder="ชื่อบริษัทผู้ออกใบกำกับ..."
                      disabled={isReadOnly}
                      className="w-full px-3 py-2 rounded-lg border border-orange-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 outline-none transition-all text-sm font-semibold bg-white shadow-inner shadow-orange-50/50"
                    />
                  </FormField>
                  
                  <div className="mt-6 pt-4 border-t border-slate-200">
                    <div className="flex flex-col gap-2">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">สถานะเอกสารภาษี</span>
                      {invoiceDuplicate ? (
                        <div className="flex items-center gap-1.5 text-rose-600 bg-rose-50 px-2 py-1 rounded-md w-fit border border-rose-200 mb-2 shadow-sm">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider">⚠️ พบเลขซ้ำในระบบ</span>
                        </div>
                      ) : formData.invoice_no ? (
                        <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md w-fit border border-emerald-200 mb-2 shadow-sm">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider">พร้อมใช้งาน</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-orange-600 bg-white px-2 py-1 rounded-md w-fit border border-orange-200 mb-2 shadow-sm">
                          <span className="relative flex h-2 w-2">
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-400"></span>
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider">รอข้อมูลเลขที่ใบกำกับ...</span>
                        </div>
                      )}
                      <p className="text-xs text-orange-700 font-medium leading-relaxed mt-1.5">
                        ข้อมูลที่ระบุในส่วนนี้จะถูกใช้เป็นค่าเริ่มต้นให้กับรถทุกคันโดยอัตโนมัติ เพื่อประหยัดเวลาในการคีย์เอกสาร
                      </p>
                    </div>
                  </div>
              </DashboardGridColumn>
            </DashboardGridLayout>
          </div>
      </div>

      {/* New Creditor Modal */}
      {isNewCreditorModalOpen && (
        <ModalFrame
          onClose={() => setIsNewCreditorModalOpen(false)}
          title="จัดการข้อมูลผู้จำหน่าย (Vendor Setup)"
          maxWidth="6xl"
        >
          <div className="w-full flex flex-col p-4 sm:p-6 overflow-x-hidden">
             <VendorPage />
          </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default ReceiveTabContent;
