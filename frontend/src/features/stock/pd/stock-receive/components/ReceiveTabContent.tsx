import React, { useState } from 'react';
import { TbBuildingWarehouse, TbFileSpreadsheet, TbX, TbInfoCircle, TbFolder, TbCalendar, TbFileImport, TbPlus, TbUserPlus } from 'react-icons/tb';
import { FormSection, FormField, Button, PageTitle } from '@/components';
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
      <input id="excel-import-input" type="file" accept=".xlsx, .xls, .csv" className="hidden" onChange={handleFileChange} />

      {/* ── Excel Import Banner ── */}
      {importedFile && (
        <div className="flex items-center gap-4 bg-orange-500 text-white rounded-2xl px-6 py-4 shadow-lg shadow-orange-200/40 animate-in slide-in-from-top duration-300">
          <div className="p-2 bg-white/20 rounded-xl shrink-0">
            <TbFileSpreadsheet size={22} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest opacity-80 leading-none">ไฟล์ที่นำเข้า</p>
            <p className="text-base font-semibold leading-tight mt-0.5 truncate">{importedFile.fileName}</p>
          </div>
          <div className="text-center px-5 border-x border-white/20">
            <p className="text-xs font-bold uppercase tracking-widest opacity-80 leading-none">จำนวนรถรวม</p>
            <p className="text-base font-semibold leading-tight mt-0.5">{importedFile.vehicleCount} <span className="text-sm font-semibold opacity-80">คัน</span></p>
          </div>
          <div className="text-center px-5 border-r border-white/20">
            <p className="text-xs font-bold uppercase tracking-widest opacity-80 leading-none">นำเข้าตามสถานะ</p>
            <p className="text-base font-semibold leading-tight mt-0.5">{formData.source_from || '-'}</p>
          </div>
          {!isReadOnly && (
            <button
              type="button"
              onClick={onCancelImport}
              className="shrink-0 flex items-center gap-2 px-4 py-2 bg-white/15 hover:bg-white/25 border border-white/30 rounded-xl text-sm font-bold transition-all active:scale-95"
            >
              <TbX size={16} />
              ยกเลิก Excel นี้
            </button>
          )}
        </div>
      )}

      <div className="relative z-10">
          {/* Header Area */}
          <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2">
            <div className="flex items-center gap-3 shrink-0">
              <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
                <TbBuildingWarehouse size={24} />
              </div>
              <div>
                <PageTitle>บันทึกข้อมูลเอกสารรับสินค้า</PageTitle>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {!isHeaderReady && !isReadOnly && (
                <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50/50 border border-amber-100 rounded-lg px-2.5 py-1 animate-in slide-in-from-right duration-300">
                  <TbInfoCircle size={14} className="shrink-0" />
                  <span className="text-[11px] font-semibold whitespace-nowrap">กรุณาเลือกสาขาและประเภทที่มาก่อน</span>
                </div>
              )}
              {!isReadOnly && (
                <Button
                  variant={isHeaderReady ? 'success' : 'outline'}
                  size="lg"
                  icon={TbFileImport}
                  disabled={!isHeaderReady}
                  onClick={() => isHeaderReady && document.getElementById('excel-import-input')?.click()}
                  className={isHeaderReady ? 'shadow-md' : ''}
                >
                  {isHeaderReady ? `นำเข้า EXCEL (${formData.source_from})` : 'นำเข้าข้อมูล EXCEL'}
                </Button>
              )}
            </div>
          </section>

          <div className={`space-y-10 pt-4 ${isReadOnly ? 'pointer-events-none' : ''}`}>
          {/* Section 1: ข้อมูลบิลรับสินค้า */}
          <FormSection title="ข้อมูลเอกสารรับสินค้า" showDivider={false} cols={3}>

            <FormField label="เลขที่ใบรับ">
              <input
                type="text"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-xs font-semibold cursor-default select-none"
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
              <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                <input
                  type="text"
                  readOnly
                  value={branchValue}
                  placeholder="เลือกสาขาที่รับรถ..."
                  onClick={onOpenBranchModal}
                  className="w-full px-4 py-2.5 text-xs font-semibold outline-none cursor-pointer bg-white"
                />
                <button
                  type="button"
                  onClick={onOpenBranchModal}
                  className="w-12 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600 transition-colors"
                >
                  <TbFolder size={20} />
                </button>
              </div>
            </FormField>

            <FormField label="คลังสินค้า">
              <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                <input
                  type="text"
                  readOnly
                  disabled={formData.branch_id === 0}
                  value={warehouseValue}
                  placeholder="เลือกคลังสินค้า..."
                  onClick={formData.branch_id === 0 ? undefined : onOpenWarehouseModal}
                  className={`w-full px-4 py-2.5 text-xs font-semibold outline-none bg-white ${formData.branch_id === 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                />
                <button
                  type="button"
                  disabled={formData.branch_id === 0}
                  onClick={onOpenWarehouseModal}
                  className={`w-12 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600 transition-colors ${formData.branch_id === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <TbFolder size={20} />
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
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white cursor-pointer"
              >
                {sourceOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </FormField>

            <FormField 
              label="รหัสเจ้าหนี้ / ผู้จำหน่าย" 
              error={hasCreditorMatch ? undefined : '⚠️ ไม่พบข้อมูลเจ้าหนี้'}
              labelRight={
                <button
                  type="button"
                  onClick={() => setIsNewCreditorModalOpen(true)}
                  className="flex items-center gap-1 text-[11px] font-bold text-orange-500 hover:text-orange-600 bg-orange-50 hover:bg-orange-100 px-2 py-1 rounded-md transition-colors"
                  title="เพิ่มข้อมูลใหม่"
                >
                  <TbPlus size={14} /> เพิ่มข้อมูลใหม่
                </button>
              }
            >
              <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                <input
                  type="text"
                  value={supplierValue}
                  placeholder="ค้นหารหัสเจ้าหนี้..."
                  onChange={(e) => {
                    const code = e.target.value;
                    const matched = creditorOptions.find(c => (c.supplier_id || '').toLowerCase() === (code || '').trim().toLowerCase());
                    setFormData(p => ({ ...p, supplier_id: code, creditor_name: matched?.creditor_name ?? p.creditor_name }));
                  }}
                  className="w-full px-4 py-2.5 text-xs font-semibold outline-none bg-white"
                />
                <button
                  type="button"
                  onClick={onOpenCreditorModal}
                  className="w-12 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600 transition-colors"
                >
                  <TbFolder size={20} />
                </button>
              </div>
            </FormField>

            <FormField label="ผู้ผลิตรถ (VENDOR)">
              <input
                type="text"
                value={formData.creditor_name}
                onChange={(e) => setFormData((p) => ({ ...p, creditor_name: e.target.value }))}
                placeholder="ระบุชื่อผู้ผลิตรถ..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white"
              />
            </FormField>

            <FormField label="เลขที่ใบส่งรถ / ใบส่งของ">
              <input
                type="text"
                value={formData.delivery_no}
                onChange={(e) => setFormData((p) => ({ ...p, delivery_no: e.target.value }))}
                placeholder="ระบุเลขที่ใบส่งรถ..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white"
              />
            </FormField>

            <FormField label="วันที่ส่งของ">
              <DatePicker
                value={formData.delivery_date || ''}
                onChange={(val: string) => setFormData((p) => ({ ...p, delivery_date: val }))}
                disabled={isReadOnly}
              />
            </FormField>

          </FormSection>

          {/* Section 2: ข้อมูลใบกำกับภาษี */}
          <div className="bg-gradient-to-r from-orange-50/80 to-amber-50/80 border border-orange-100 rounded-2xl p-6 shadow-sm mt-6">
            <FormSection title="ข้อมูลใบกำกับภาษี" showDivider={false} cols={3}>

              <FormField label="เลขที่ใบกำกับภาษี" error={invoiceDuplicate ? `⚠️ เลขใบกำกับ ${invoiceDuplicate} ถูกใช้ไปแล้ว` : undefined}>
                <div className="space-y-1">
                  <input
                    type="text"
                    value={formData.invoice_no}
                    onChange={(e) => { setFormData((p) => ({ ...p, invoice_no: e.target.value })); setInvoiceDuplicate(null); }}
                    onBlur={handleInvoiceBlur}
                    placeholder="ระบุเลขที่ใบกำกับภาษี..."
                    disabled={isReadOnly}
                    className="w-full px-4 py-2.5 rounded-xl border border-orange-200/50 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white uppercase shadow-inner shadow-orange-100/50"
                  />
                </div>
              </FormField>

              <FormField label="วันที่ใบกำกับภาษี">
                <DatePicker
                  value={formData.invoice_date || ''}
                  onChange={(val: string) => setFormData((p) => ({ ...p, invoice_date: val }))}
                  disabled={isReadOnly}
                />
              </FormField>

              <FormField label="ผู้ออกใบกำกับภาษี" colSpan={1}>
                <input
                  type="text"
                  value={formData.invoice_issuer_name}
                  onChange={(e) => setFormData((p) => ({ ...p, invoice_issuer_name: e.target.value }))}
                  placeholder="ชื่อบริษัทผู้ออกใบกำกับ..."
                  disabled={isReadOnly}
                  className="w-full px-4 py-2.5 rounded-xl border border-orange-200/50 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white shadow-inner shadow-orange-100/50"
                />
              </FormField>

            </FormSection>
          </div>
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
