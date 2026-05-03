import { TbReceiptTax, TbBuildingWarehouse, TbFolder } from 'react-icons/tb';
import type { StockReceiveFormData } from '../types';

type BranchOption = { id: number; branch_name: string; };
type WarehouseOption = { id: number; warehouse_name: string; };
type CreditorOption = { supplier_id: string; creditor_name: string; };
type ReceiveFormErrors = { branch_id?: string; receive_date?: string; receive_id?: string; };

import type { Dispatch, SetStateAction } from 'react';

type Props = {
  formData: StockReceiveFormData;
  setFormData: Dispatch<SetStateAction<StockReceiveFormData>>;
  activeBranches: BranchOption[];
  activeWarehouses: WarehouseOption[];
  creditorOptions: CreditorOption[];
  inputClass: string;
  labelClass: string;
  onOpenBranchModal: () => void;
  onOpenWarehouseModal: () => void;
  onCancel: () => void;
  onNext: () => void;
  errors: ReceiveFormErrors;
  onOpenCreditorModal: () => void;
  onClearError: (field: keyof ReceiveFormErrors) => void;
  onImportExcel: (items: any[]) => void;
};

const ReceiveTabContent = ({
  formData, setFormData, activeBranches, activeWarehouses, creditorOptions,
  onOpenBranchModal, onOpenWarehouseModal, errors,
  onOpenCreditorModal, onClearError, onImportExcel,
}: Props) => {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { importFromExcel } = await import('../../utils/excelUtils');
      const items = await importFromExcel(file);
      onImportExcel(items);
      e.target.value = '';
    } catch (error) {
      alert('ไม่สามารถนำเข้าข้อมูลได้ กรุณาตรวจสอบไฟล์ Excel อีกครั้ง');
    }
  };

  const hasCreditorMatch = !(formData.supplier_id || '').trim() || creditorOptions.some(
    (c) => (c.supplier_id || '').toLowerCase() === (formData.supplier_id || '').trim().toLowerCase()
  );

  // 🎯 High-Contrast Premium Styling
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-900 transition-all";
  const requiredInput = `${classicInput}`;
  const sideLabel = "w-[140px] shrink-0 text-right text-base font-semibold text-gray-700 leading-tight";
  const lookupBtn = "w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0";

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <input id="excel-import-input" type="file" accept=".xlsx, .xls, .csv" className="hidden" onChange={handleFileChange} />

      <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-100 text-gray-900">
        <h3 className="text-xl font-semibold text-gray-800 tracking-tight">ข้อมูลบิลรับสินค้า (Receive Bill Info)</h3>
        <button type="button" onClick={() => document.getElementById('excel-import-input')?.click()} className="px-8 py-3 rounded-2xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-all flex items-center gap-3 ">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
          Import Excel/CSV
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 p-10 overflow-hidden relative transition-all group/container">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-[100px] opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none transition-opacity group-hover/container:opacity-30" />

        <div className="flex items-center gap-4 mb-10 border-b border-gray-50 pb-6 relative z-10">
          <div className="p-3 bg-orange-50 text-orange-500 rounded-2xl border border-orange-100 transition-transform group-hover/container:scale-110">
            <TbBuildingWarehouse size={28} />
          </div>
          <div>
            <h4 className="text-2xl font-semibold text-gray-800 tracking-tight">บันทึกข้อมูลเอกสารรับสินค้า</h4>
            <p className="text-xs font-semibold text-gray-600 mt-1">กรอกข้อมูลหลักของใบสำคัญรับสินค้าและข้อมูลคู่ค้า</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-x-14 gap-y-10 relative z-10">
          {/* Section 1: ข้อมูลหลักเอกสาร (Main Doc Info) */}
          <div className="xl:col-span-4 space-y-6">
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>เลขที่ใบรับ <span className="text-red-500">*</span></label>
              <div className="flex-1 flex flex-col">
                <input type="text" value={formData.receive_id} onChange={(e) => { setFormData((p) => ({ ...p, receive_id: e.target.value })); onClearError('receive_id'); }} className={`${requiredInput} text-indigo-600 uppercase group-hover/field:border-accent-300 transition-colors`} />
                {errors.receive_id && <span className="text-[10px] text-red-500 mt-1 font-semibold uppercase tracking-widest">{errors.receive_id}</span>}
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>วันที่รับรถ <span className="text-red-500">*</span></label>
              <div className="flex-1 flex flex-col">
                <input type="date" value={formData.receive_date} onChange={(e) => { setFormData((p) => ({ ...p, receive_date: e.target.value })); onClearError('receive_date'); }} className={`${requiredInput} group-hover/field:border-accent-300 transition-colors`} />
                {errors.receive_date && <span className="text-[10px] text-red-500 mt-1 font-semibold uppercase tracking-widest">{errors.receive_date}</span>}
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>สาขาที่รับ <span className="text-red-500">*</span></label>
              <div className="flex-1 flex flex-col">
                <div className="flex">
                  <input type="text" readOnly value={activeBranches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-900 transition-all cursor-pointer group-hover/field:border-accent-300 caret-transparent rounded-r-none border-r-0" onClick={onOpenBranchModal} />
                  <button type="button" onClick={onOpenBranchModal} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
                </div>
                {errors.branch_id && <span className="text-[10px] text-red-500 mt-1 font-semibold uppercase tracking-widest">{errors.branch_id}</span>}
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>คลังสินค้า</label>
              <div className="flex-1 flex">
                  <input type="text" readOnly value={activeWarehouses.find((w) => w.id === formData.warehouse_id)?.warehouse_name ?? ''} className={`w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-900 transition-all ${formData.branch_id === 0 ? 'bg-gray-50 text-gray-400 border-gray-100 opacity-50' : 'cursor-pointer group-hover/field:border-accent-300 caret-transparent'} rounded-r-none border-r-0`} onClick={formData.branch_id !== 0 ? onOpenWarehouseModal : undefined} disabled={formData.branch_id === 0} />
                  <button type="button" onClick={onOpenWarehouseModal} disabled={formData.branch_id === 0} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>ประเภทรถ</label>
              <div className="flex-1 flex p-1 bg-gray-50 rounded-2xl border border-gray-200">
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
          </div>

          {/* Section 2: ข้อมูลคู่ค้าและการจัดส่ง (Supplier & Delivery Info) */}
          <div className="xl:col-span-4 space-y-6">
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>รหัสเจ้าหนี้</label>
              <div className="flex-1 flex flex-col">
                <div className="flex">
                  <input type="text" value={formData.supplier_id} onChange={(e) => {
                    const code = e.target.value;
                    const matched = creditorOptions.find(c => (c.supplier_id || '').toLowerCase() === (code || '').trim().toLowerCase());
                    setFormData(p => ({ ...p, supplier_id: code, creditor_name: matched?.creditor_name ?? p.creditor_name }));
                  }} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-900 transition-all group-hover/field:border-accent-300 uppercase rounded-r-none border-r-0" />
                  <button type="button" onClick={onOpenCreditorModal} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
                </div>
                {!hasCreditorMatch && <span className="text-[10px] text-amber-600 mt-1 font-semibold uppercase italic tracking-wide">⚠️ ไม่พบข้อมูลเจ้าหนี้</span>}
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>ผู้ผลิตรถ</label>
              <input type="text" value={formData.creditor_name} onChange={(e) => setFormData((p) => ({ ...p, creditor_name: e.target.value }))} className={`${classicInput} flex-1 bg-white group-hover/field:border-accent-300 transition-colors`} />
            </div>
            <div className="flex items-center gap-4">
              <label className={sideLabel}>ประเภทที่มา</label>
              <div className="flex-1">
                <select
                  value={formData.source_from || 'พร้อมขาย'}
                  onChange={(e) => setFormData({ ...formData, source_from: e.target.value })}
                  className={classicInput}
                >
                  <option value="พร้อมขาย">พร้อมขาย</option>
                  <option value="รับเทิร์น">รับเทิร์น</option>
                  <option value="ประมูล">ประมูล</option>
                  <option value="รับซื้อ">รับซื้อ</option>
                  <option value="รถคืน">รถคืน</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>เลขใบส่งรถ</label>
              <input type="text" value={formData.delivery_no} onChange={(e) => setFormData((p) => ({ ...p, delivery_no: e.target.value }))} className={`${classicInput} flex-1 bg-white group-hover/field:border-accent-300 transition-colors`} />
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>วันที่ส่งของ</label>
              <input type="date" value={formData.delivery_date} onChange={(e) => setFormData((p) => ({ ...p, delivery_date: e.target.value }))} className={`${classicInput} group-hover/field:border-accent-300 transition-colors`} />
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>หมายเหตุ (บิล)</label>
              <textarea rows={1} value={formData.remark} onChange={(e) => setFormData((p) => ({ ...p, remark: e.target.value }))} className={`${classicInput} flex-1 resize-none bg-white group-hover/field:border-accent-300 transition-colors`} placeholder="หมายเหตุรวมของบิลนี้..." />
            </div>
          </div>

          {/* Tax Section - Styled like a premium sidebar Info card */}
          <div className="xl:col-span-4">
            <div className="h-full bg-amber-50/20 rounded-[2.5rem] p-10 border border-amber-100 relative overflow-hidden flex flex-col group/tax shadow-sm hover:shadow-md transition-all">
              {/* Decorative background accent */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-orange-200 rounded-full blur-[80px] opacity-10 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

              <div className="flex items-center gap-4 mb-10 border-b border-amber-100/50 pb-6 relative z-10">
                <div className="p-3.5 bg-white text-orange-500 rounded-2xl border border-amber-100 shadow-sm transition-transform group-hover/tax:rotate-6">
                  <TbReceiptTax size={26} />
                </div>
                <div>
                  <p className="text-xl font-bold text-gray-800 tracking-tight leading-none">ข้อมูลใบกำกับภาษี</p>
                  <p className="text-[11px] font-semibold text-amber-600 mt-1.5 uppercase tracking-widest opacity-70">Tax Invoice Information</p>
                </div>
              </div>

              <div className="space-y-7 relative z-10 flex-1 text-gray-900">
                <div className="flex flex-col gap-2 group/ti-field">
                  <label className="text-[13px] font-bold text-gray-600 ml-1">เลขที่ใบกำกับภาษี</label>
                  <input type="text" value={formData.invoice_no} onChange={(e) => setFormData((p) => ({ ...p, invoice_no: e.target.value }))} className={`${classicInput} !border-amber-100 focus:!border-orange-400 bg-white/80 group-hover/ti-field:border-orange-300 transition-colors uppercase`} placeholder="ระบุเลขที่ใบกำกับภาษี..." />
                </div>
                <div className="flex flex-col gap-2 group/ti-field">
                  <label className="text-[13px] font-bold text-gray-600 ml-1">วันที่ใบกำกับภาษี</label>
                  <input type="date" value={formData.invoice_date} onChange={(e) => setFormData((p) => ({ ...p, invoice_date: e.target.value }))} className={`${classicInput} !border-amber-100 focus:!border-orange-400 bg-white/80 group-hover/ti-field:border-orange-300 transition-colors`} />
                </div>
                <div className="flex flex-col gap-2 group/ti-field">
                  <label className="text-[13px] font-bold text-gray-600 ml-1">ผู้ออกใบกำกับภาษี</label>
                  <input type="text" value={formData.invoice_issuer_name} onChange={(e) => setFormData((p) => ({ ...p, invoice_issuer_name: e.target.value }))} className={`${classicInput} !border-amber-100 focus:!border-orange-400 bg-white/80 group-hover/ti-field:border-orange-300 transition-colors`} placeholder="ชื่อบริษัทผู้ออกใบกำกับ..." />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiveTabContent;
