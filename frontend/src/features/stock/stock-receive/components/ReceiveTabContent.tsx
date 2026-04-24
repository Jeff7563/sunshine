import type { Dispatch, SetStateAction } from 'react';
import { FaBoxOpen, FaXmark } from 'react-icons/fa6';
import { TbReceiptTax } from 'react-icons/tb';
import type { StockReceiveFormData } from '../types';

type BranchOption = { id: number; branch_name: string; };
type WarehouseOption = { id: number; warehouse_name: string; };
type CreditorOption = { creditor_code: string; creditor_name: string; };
type ReceiveFormErrors = { branch_id?: string; receive_date?: string; receive_code?: string; };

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
  onOpenBranchModal, onOpenWarehouseModal, onCancel, onNext, errors,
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

  const hasCreditorMatch = !formData.creditor_code.trim() || creditorOptions.some(
    (c) => c.creditor_code.toLowerCase() === formData.creditor_code.trim().toLowerCase()
  );

  const classicInput = "w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white font-medium";
  const classicLabel = "w-32 text-right text-xs font-bold text-gray-600";
  const lookupBtn = "px-2 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300 flex items-center justify-center transition-colors";

  return (
    <div className="bg-gray-50 p-6 flex flex-col gap-6">
      <input id="excel-import-input" type="file" accept=".xlsx, .xls, .csv" className="hidden" onChange={handleFileChange} />
      
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-bold text-gray-800 border-l-4 border-primary-500 pl-3">ข้อมูลบิลรับสินค้า</h3>
        <button type="button" onClick={() => document.getElementById('excel-import-input')?.click()} className="px-4 py-2 rounded-xl text-sm font-bold bg-green-600 text-white shadow-sm hover:bg-green-700 transition-all flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
          Import Excel/CSV
        </button>
      </div>

      <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-x-8 gap-y-4">
          
          {/* Column 1: สาขา / ประเภท / หมายเหตุ */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <label className={classicLabel}>สาขาที่รับสินค้า <span className="text-red-500">*</span></label>
              <div className="flex-1 flex flex-col">
                <div className="flex gap-1">
                  <input type="text" readOnly value={activeBranches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''} placeholder="เลือกสาขา..." className={`${classicInput} cursor-pointer caret-transparent`} onClick={onOpenBranchModal} />
                  <button type="button" onClick={onOpenBranchModal} className={lookupBtn}><FaBoxOpen size={12}/></button>
                </div>
                {errors.branch_id && <span className="text-xs text-red-500 mt-1 font-bold">{errors.branch_id}</span>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className={classicLabel}>คลังกลางที่เก็บรถ</label>
              <div className="flex-1 flex gap-1">
                <input type="text" readOnly value={activeWarehouses.find((w) => w.id === formData.warehouse_id)?.warehouse_name ?? ''} placeholder={formData.branch_id === 0 ? 'ระบุสาขาก่อน' : 'เลือกคลัง...'} className={`${classicInput} ${formData.branch_id === 0 ? 'bg-gray-100 text-gray-400' : 'cursor-pointer caret-transparent'}`} onClick={formData.branch_id !== 0 ? onOpenWarehouseModal : undefined} disabled={formData.branch_id === 0} />
                <button type="button" onClick={onOpenWarehouseModal} disabled={formData.branch_id === 0} className={lookupBtn}><FaBoxOpen size={12}/></button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className={classicLabel}>ประเภทสินค้า</label>
              <select value={formData.condition} onChange={(e) => setFormData((p) => ({ ...p, condition: e.target.value }))} className={`${classicInput} flex-1`}>
                <option value="รถใหม่">รถใหม่ (New)</option>
                <option value="รถมือสอง">รถมือสอง (Used)</option>
                <option value="รถเก่า">รถเก่า</option>
              </select>
            </div>
            <div className="flex items-start gap-2 pt-2">
              <label className={`${classicLabel} pt-2`}>หมายเหตุ</label>
              <textarea rows={4} value={formData.remark} onChange={(e) => setFormData((p) => ({ ...p, remark: e.target.value }))} className={`${classicInput} flex-1 resize-none`} placeholder="ระบุรายละเอียดเพิ่มเติม..." />
            </div>
          </div>

          {/* Column 2: อ้างอิง / เจ้าหนี้ / ใบส่งของ */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <label className={classicLabel}>วันที่รับสินค้า <span className="text-red-500">*</span></label>
              <div className="flex-1 flex flex-col">
                <input type="date" value={formData.receive_date} onChange={(e) => { setFormData((p) => ({ ...p, receive_date: e.target.value })); onClearError('receive_date'); }} className={classicInput} />
                {errors.receive_date && <span className="text-xs text-red-500 mt-1 font-bold">{errors.receive_date}</span>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className={classicLabel}>รหัสเจ้าหนี้</label>
              <div className="flex-1 flex flex-col">
                <div className="flex gap-1">
                  <input type="text" value={formData.creditor_code} onChange={(e) => {
                    const code = e.target.value;
                    const matched = creditorOptions.find(c => c.creditor_code.toLowerCase() === code.trim().toLowerCase());
                    setFormData(p => ({ ...p, creditor_code: code, creditor_name: matched?.creditor_name ?? p.creditor_name }));
                  }} className={classicInput} placeholder="เช่น CRD-001" />
                  <button type="button" onClick={onOpenCreditorModal} className={lookupBtn}><FaBoxOpen size={12}/></button>
                </div>
                {!hasCreditorMatch && <span className="text-[10px] text-amber-600 mt-1 font-bold">ไม่พบรหัสเจ้าหนี้ในระบบ</span>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className={classicLabel}>บริษัทเจ้าหนี้</label>
              <input type="text" value={formData.creditor_name} onChange={(e) => setFormData((p) => ({ ...p, creditor_name: e.target.value }))} className={`${classicInput} flex-1 bg-gray-50`} placeholder="เช่น บริษัท เอ.พี.ฮอนด้า" />
            </div>
            <div className="flex items-center gap-2">
              <label className={classicLabel}>วันที่ส่งของ</label>
              <input type="date" value={formData.delivery_date} onChange={(e) => setFormData((p) => ({ ...p, delivery_date: e.target.value }))} className={`${classicInput} flex-1`} />
            </div>
            <div className="flex items-center gap-2">
              <label className={classicLabel}>เลขที่ใบส่งสินค้า</label>
              <input type="text" value={formData.delivery_no} onChange={(e) => setFormData((p) => ({ ...p, delivery_no: e.target.value }))} className={`${classicInput} flex-1 font-mono`} placeholder="เช่น DEL-0001" />
            </div>
          </div>

          {/* Column 3: เลขที่รับ / ใบกำกับภาษี */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <label className={classicLabel}>เลขที่ใบรับ <span className="text-red-500">*</span></label>
              <div className="flex-1 flex flex-col">
                <input type="text" value={formData.receive_code} onChange={(e) => { setFormData((p) => ({ ...p, receive_code: e.target.value })); onClearError('receive_code'); }} className={`${classicInput} font-bold text-red-600 uppercase`} placeholder="เช่น RCV-26040001" />
                {errors.receive_code && <span className="text-xs text-red-500 mt-1 font-bold">{errors.receive_code}</span>}
              </div>
            </div>
            
            <div className="border-2 border-indigo-100 rounded-xl p-5 bg-gradient-to-br from-indigo-50/50 to-white mt-5 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-100 rounded-full blur-2xl opacity-50 -translate-y-1/2 translate-x-1/2" />
              <div className="flex items-center gap-2 mb-4 relative z-10 border-b border-indigo-100 pb-2">
                <TbReceiptTax className="text-indigo-600 w-5 h-5" />
                <p className="text-[12px] font-black text-indigo-800 uppercase tracking-widest">ข้อมูลใบกำกับภาษี</p>
              </div>
              <div className="space-y-3 relative z-10">
                <div className="flex items-center gap-2">
                  <label className="w-24 text-right text-[11px] font-bold text-gray-600">เลขที่ใบกำกับ</label>
                  <input type="text" value={formData.invoice_no} onChange={(e) => setFormData((p) => ({ ...p, invoice_no: e.target.value }))} className={`${classicInput} flex-1 text-xs`} />
                </div>
                <div className="flex items-center gap-2">
                  <label className="w-24 text-right text-[11px] font-bold text-gray-600">วันที่ใบกำกับ</label>
                  <input type="date" value={formData.invoice_date} onChange={(e) => setFormData((p) => ({ ...p, invoice_date: e.target.value }))} className={`${classicInput} flex-1 text-xs`} />
                </div>
                <div className="flex items-center gap-2">
                  <label className="w-24 text-right text-[11px] font-bold text-gray-600">ผู้ออกใบกำกับ</label>
                  <input type="text" value={formData.invoice_issuer_name} onChange={(e) => setFormData((p) => ({ ...p, invoice_issuer_name: e.target.value }))} className={`${classicInput} flex-1 text-xs`} />
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Meta info & Actions placed inline at bottom for the Tab content */}
      <div className="flex items-center justify-between border-t border-gray-200 pt-4 mt-2">
        <div className="flex gap-4 text-xs font-bold text-gray-400">
          <span>ผู้บันทึก: <span className="text-gray-600">{formData.created_by || '-'}</span></span>
          <span>วันที่บันทึก: <span className="text-gray-600">{formData.created_date || '-'}</span></span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onCancel} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-sm font-bold text-gray-700 flex items-center gap-2">
             <FaXmark size={14} className="text-red-500" /> ยกเลิก
          </button>
          <button onClick={onNext} className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-bold shadow-sm transition-all">
            ถัดไป: เพิ่มรายการรถ →
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiveTabContent;
