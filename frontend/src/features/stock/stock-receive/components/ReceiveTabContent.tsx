import { useState } from 'react';
import { TbReceiptTax, TbBuildingWarehouse, TbFileSpreadsheet, TbX, TbInfoCircle } from 'react-icons/tb';
import { FormInput, LookupInput, FormSelect } from '../../components/FormElements';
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
  onCancel: () => void;
  onNext: () => void;
  errors: ReceiveFormErrors;
  onOpenCreditorModal: () => void;
  onClearError: (field: keyof ReceiveFormErrors) => void;
  onImportExcel: (items: ReceiveVehicleItem[], fileInfo: ImportedFileInfo) => void;
  onCancelImport: () => void;
  importedFile: ImportedFileInfo | null;
  userName: string;
  inputClass?: string;
  labelClass?: string;
  /** รายการทั้งหมดในระบบ — ใช้ตรวจ invoice_no ซ้ำ */
  existingItems?: { id: number; invoice_no?: string; ref_id?: string; }[];
  /** id ที่กำลังแก้ไข — ยกเว้น ตอนตรวจซ้ำ */
  editingItemId?: number | null;
  isReadOnly?: boolean;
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
}: Props & { isReadOnly?: boolean }) => {

  // ── ตรวจสอบว่ากรอก Header ครบพอจะ Import ได้ยัง ──
  const isHeaderReady = formData.branch_id !== 0 && !!(formData.source_from || '').trim();

  // \u2500\u2500 Invoice No \u0e0b\u0e49\u0e33 \u2500\u2500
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
    setInvoiceDuplicate(match ? (match.ref_id ? `${match.invoice_no ?? ''} (ในใบรับ ${match.ref_id})` : (match.invoice_no ?? null)) : null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { importFromExcel } = await import('../../utils/excelUtils');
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


  return (
    <div className="bg-transparent flex flex-col gap-6">
      <input id="excel-import-input" type="file" accept=".xlsx, .xls, .csv" className="hidden" onChange={handleFileChange} />

      {/* ── Excel Import Banner (แสดงเมื่อ import แล้ว) ── */}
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

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 relative z-10 items-start">
        {/* Main Document Section (8 cols) */}
        <div className={`xl:col-span-8 bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-xl shadow-gray-200/30 ${isReadOnly ? 'pointer-events-none' : ''}`}>
          <div className="flex items-center justify-between mb-10 border-b border-gray-50 pb-8 relative z-10">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-50 text-orange-500 rounded-2xl border border-orange-100 transition-transform group-hover/container:scale-110">
                <TbBuildingWarehouse size={32} />
              </div>
              <div>
                <h4 className="text-2xl font-bold text-gray-800 tracking-tight">บันทึกข้อมูลเอกสารรับสินค้า</h4>
              </div>
            </div>

            {/* ── ปุ่ม Import Excel (disabled ถ้ายังไม่กรอก Header หรือยกเลิกแล้ว) ── */}
            <div className="flex items-center gap-4">
              {!isHeaderReady && !isReadOnly && (
                <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 animate-in slide-in-from-right duration-300">
                  <TbInfoCircle size={18} className="shrink-0" />
                  <span className="text-sm font-semibold whitespace-nowrap">กรุณาเลือกสาขาและประเภทที่มาก่อน</span>
                </div>
              )}
              {!isReadOnly && (
                <button
                  type="button"
                  disabled={!isHeaderReady}
                  onClick={() => isHeaderReady && document.getElementById('excel-import-input')?.click()}
                  className={`px-8 py-3 rounded-2xl text-sm font-bold transition-all flex items-center gap-3 shadow-md ${isHeaderReady
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer'
                    : 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed shadow-none'
                    }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  {isHeaderReady ? `นำเข้า EXCEL (${formData.source_from})` : 'นำเข้าข้อมูล EXCEL'}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
            {/* Row 1 */}
            <div className="space-y-2">
              <label className="text-base font-semibold text-slate-500 ml-1">เลขที่ใบรับ</label>
              <div className="w-full px-5 py-3 rounded-xl border border-slate-100 bg-slate-50/50 text-base font-bold text-slate-900 shadow-sm">
                {formData.receive_id || 'ระบบจะรันเลขให้อัตโนมัติ'}
              </div>
            </div>

            <FormInput
              label="วันที่รับรถ"
              type="date"
              value={formData.receive_date}
              onChange={(e) => { setFormData((p) => ({ ...p, receive_date: e.target.value })); onClearError('receive_date'); }}
              error={errors.receive_date}
              required
            />

            {/* Row 2 */}
            <LookupInput
              label="สาขาที่รับ"
              value={activeBranches.find((b) => b.id === formData.branch_id) ? `[${activeBranches.find((b) => b.id === formData.branch_id)?.branch_code}] ${activeBranches.find((b) => b.id === formData.branch_id)?.branch_name}` : ''}
              onClick={onOpenBranchModal}
              error={errors.branch_id}
              required
              placeholder="เลือกสาขาที่รับรถ..."
            />

            <LookupInput
              label="คลังสินค้า"
              value={activeWarehouses.find((w) => w.id === formData.warehouse_id) ? `[${activeWarehouses.find((w) => w.id === formData.warehouse_id)?.warehouse_code}] ${activeWarehouses.find((w) => w.id === formData.warehouse_id)?.warehouse_name}` : ''}
              onClick={formData.branch_id !== 0 ? onOpenWarehouseModal : undefined}
              disabled={formData.branch_id === 0}
              placeholder="เลือกคลังสินค้า..."
            />

            {/* Row 3 */}
            <div className="space-y-2">
              <label className="text-base font-semibold text-slate-500 ml-1">ประเภทรถ</label>
              <div className="flex p-1 bg-gray-50 rounded-2xl border border-gray-200">
                {[
                  { id: 'รถใหม่', label: 'รถใหม่' },
                  { id: 'รถมือสอง', label: 'รถมือสอง' },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, condition: option.id }))}
                    className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${formData.condition === option.id
                      ? 'bg-orange-500 text-white shadow-md scale-[1.02]'
                      : 'text-gray-400 hover:text-orange-500 hover:bg-orange-50/30'
                      }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <LookupInput
              label="รหัสเจ้าหนี้ / ผู้จำหน่าย"
              value={formData.supplier_id ? (formData.creditor_name ? `[${formData.supplier_id}] ${formData.creditor_name}` : formData.supplier_id) : ''}
              onChange={(e) => {
                const code = e.target.value;
                const matched = creditorOptions.find(c => (c.supplier_id || '').toLowerCase() === (code || '').trim().toLowerCase());
                setFormData(p => ({ ...p, supplier_id: code, creditor_name: matched?.creditor_name ?? p.creditor_name }));
              }}
              onClick={onOpenCreditorModal}
              error={!hasCreditorMatch ? '⚠️ ไม่พบข้อมูลเจ้าหนี้' : undefined}
              placeholder="ค้นหารหัสเจ้าหนี้..."
            />

            {/* Row 4 */}
            <FormInput
              label="ผู้ผลิตรถ (VENDOR)"
              value={formData.creditor_name}
              onChange={(e) => setFormData((p) => ({ ...p, creditor_name: e.target.value }))}
              placeholder="ระบุชื่อผู้ผลิตรถ..."
            />

            <FormSelect
              label="ประเภทที่มา"
              value={formData.source_from || ''}
              onChange={(e) => {
                setFormData({ ...formData, source_from: e.target.value });
                onClearError('source_from');
              }}
              options={sourceOptions}
              error={errors.source_from}
              required
            />

            {/* Row 5 */}
            <FormInput
              label="เลขที่ใบส่งรถ / ใบส่งของ"
              value={formData.delivery_no}
              onChange={(e) => setFormData((p) => ({ ...p, delivery_no: e.target.value }))}
              placeholder="ระบุเลขที่ใบส่งรถ..."
            />

            <FormInput
              label="วันที่ส่งของ"
              type="date"
              value={formData.delivery_date}
              onChange={(e) => setFormData((p) => ({ ...p, delivery_date: e.target.value }))}
            />
          </div>
        </div>

        {/* Tax Section - Styled like a premium sidebar Info card */}
        <div className={`xl:col-span-4 ${isReadOnly ? 'pointer-events-none opacity-80' : ''}`}>
          <div className="h-full bg-amber-50/20 rounded-[2.5rem] p-10 border border-amber-100 relative overflow-hidden flex flex-col group/tax transition-all">
            <div className="absolute top-0 right-0 w-40 h-40 bg-orange-200 rounded-full blur-[80px] opacity-10 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="flex items-center gap-4 mb-10 border-b border-amber-100/50 pb-6 relative z-10">
              <div className="p-3.5 bg-white text-orange-500 rounded-2xl border border-amber-100 shadow-sm transition-transform group-hover/tax:rotate-6">
                <TbReceiptTax size={26} />
              </div>
              <div>
                <p className="text-xl font-semibold text-gray-800 tracking-tight leading-none">ข้อมูลใบกำกับภาษี</p>
                <p className="text-sm font-semibold text-amber-600 mt-1.5 uppercase tracking-widest opacity-70">Tax Invoice Information</p>
              </div>
            </div>

            <div className="space-y-7 relative z-10 flex-1 text-gray-900">
              {/* Invoice No + duplicate warning */}
              <div className="space-y-1">
                <FormInput
                  label="เลขที่ใบกำกับภาษี"
                  value={formData.invoice_no}
                  onChange={(e) => { setFormData((p) => ({ ...p, invoice_no: e.target.value })); setInvoiceDuplicate(null); }}
                  onBlur={handleInvoiceBlur}
                  placeholder="ระบุเลขที่ใบกำกับภาษี..."
                  orientation="vertical"
                  disabled={isReadOnly}
                  className={`bg-white/80 uppercase ${invoiceDuplicate
                    ? '!border-amber-400 focus:!ring-amber-400/20'
                    : '!border-amber-100 focus:!border-orange-400'
                    }`}
                />
                {invoiceDuplicate && !isReadOnly && (
                  <div className="flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 animate-in fade-in duration-200">
                    <TbInfoCircle size={14} className="shrink-0" />
                    <p className="text-sm font-semibold">⚠️ เลขใบกำกับ <span className="font-bold">{invoiceDuplicate}</span> ถูกใช้ไปแล้ว — ที่ถูกต้องให้ลงท้ายด้วย - หรือ /</p>
                  </div>
                )}
              </div>
              <FormInput
                label="วันที่ใบกำกับภาษี"
                type="date"
                value={formData.invoice_date}
                onChange={(e) => setFormData((p) => ({ ...p, invoice_date: e.target.value }))}
                orientation="vertical"
                disabled={isReadOnly}
                className="!border-amber-100 focus:!border-orange-400 bg-white/80"
              />
              <FormInput
                label="ผู้ออกใบกำกับภาษี"
                value={formData.invoice_issuer_name}
                onChange={(e) => setFormData((p) => ({ ...p, invoice_issuer_name: e.target.value }))}
                placeholder="ชื่อบริษัทผู้ออกใบกำกับ..."
                orientation="vertical"
                disabled={isReadOnly}
                className="!border-amber-100 focus:!border-orange-400 bg-white/80"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiveTabContent;
