import { FaBoxOpen, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbInfoCircle, TbCalculator, TbReceiptTax } from 'react-icons/tb';
import type { StockCostFormData } from '../types';

interface CostInformationFormProps {
  formData: StockCostFormData;
  setFormData: React.Dispatch<React.SetStateAction<StockCostFormData>>;
  branches: any[];
  mockEmployees: any[];
  handleLookupReceive: () => void;
  setBranchModalOpen: () => void;
  setEmployeeModalOpen: () => void;
  setCreditorModalOpen: () => void;
  dueDate: string;
  editingId?: number | null;
  userName?: string;
}

const CostInformationForm = ({
  formData,
  setFormData,
  branches,
  handleLookupReceive,
  setBranchModalOpen,
  setEmployeeModalOpen,
  setCreditorModalOpen,
  dueDate,
  editingId,
}: CostInformationFormProps) => {
  // 🎯 Premium Standard Styling (Matching Repair Module)
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-black text-gray-900 transition-all shadow-sm";
  const requiredInput = `${classicInput}`;
  const sideLabel = "w-[144px] shrink-0 text-right text-[13px] font-black text-gray-400 uppercase tracking-[0.05em]";
  const lookupBtn = "px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-all active:scale-95 shadow-sm";

  // Helper to format date to DD-MM-YYYY
  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr || dateStr === '-') return '-';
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

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-xl shadow-gray-200/30 relative overflow-hidden transition-all">
        {/* Header decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-[100px] opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

        <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-8 relative z-10">
          <div className="p-3 bg-accent-50 text-accent-700 rounded-2xl border border-accent-100 shadow-sm">
            <TbCalculator size={32} />
          </div>
          <div>
            <h4 className="text-xl font-black text-gray-800 tracking-tight">บันทึกข้อมูลต้นทุนหลัก (Main Cost Details)</h4>
            <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest mt-1">บันทึกรายละเอียดราคาต้นทุนรายคันและพอร์ตภาษีซื้อ</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 relative z-10">
          {/* Main Document Section (8 cols) */}
          <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <label className={sideLabel}>เลขที่รับต้นทุน</label>
                <div className="flex-1 bg-gray-50 border border-gray-100 px-4 py-2.5 rounded-xl text-sm font-bold text-gray-400 shadow-inner">
                  {formData.cost_code || 'Auto-generated'}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>วันที่ทำรายการ</label>
                <input type="date" value={formData.record_date} onChange={(e) => setFormData(p => ({ ...p, record_date: e.target.value }))} className={classicInput} />
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>เลขใบรับสินค้า <span className="text-red-500">*</span></label>
                <div className="flex-1 flex gap-1.5">
                  <input type="text" value={formData.receive_ref_no || ''} onChange={(e) => setFormData(p => ({ ...p, receive_ref_no: e.target.value }))} className={`${requiredInput} text-indigo-600 uppercase font-mono`} placeholder="อ้างอิงใบรับรถ..." />
                  <button type="button" onClick={handleLookupReceive} className={lookupBtn}><FaMagnifyingGlass size={14} className="text-gray-400" /></button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>เลขที่ใบส่งสินค้า</label>
                <input type="text" value={formData.delivery_no || ''} onChange={(e) => setFormData(p => ({ ...p, delivery_no: e.target.value }))} className={classicInput} placeholder="เช่น DEL-0001" />
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>วันที่ส่งของ</label>
                <input type="date" value={formData.delivery_date || ''} onChange={(e) => setFormData(p => ({ ...p, delivery_date: e.target.value }))} className={classicInput} />
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <label className={sideLabel}>สาขาที่รับสินค้า</label>
                <div className="flex-1 flex gap-1.5">
                  <input type="text" readOnly value={branches.find(b => b.id === formData.branch_id)?.branch_name || ''} className={`${classicInput} cursor-pointer bg-gray-50/50`} placeholder="เลือกสาขา..." onClick={setBranchModalOpen} />
                  <button type="button" onClick={setBranchModalOpen} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>พนักงานผู้รับ</label>
                <div className="flex-1 flex gap-1.5">
                  <input type="text" readOnly value={formData.receiver_id || ''} className={`${classicInput} cursor-pointer bg-gray-50/50`} placeholder="เลือกพนักงาน..." onClick={setEmployeeModalOpen} />
                  <button type="button" onClick={setEmployeeModalOpen} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>บริษัทผู้จำหน่าย</label>
                <div className="flex-1 flex gap-1.5">
                  <input type="text" readOnly value={formData.supplier_id || ''} className={`${classicInput} font-mono cursor-pointer bg-gray-50/50`} placeholder="รหัสเจ้าหนี้..." onClick={setCreditorModalOpen} />
                  <button type="button" onClick={setCreditorModalOpen} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>ประเภทการจ่าย</label>
                <div className="flex-1 flex p-1 bg-gray-50 border border-gray-200 rounded-2xl">
                  {[
                    { id: 1, label: 'เงินสด' },
                    { id: 2, label: 'เครดิต' }
                  ].map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, payment_type: type.id as any }))}
                      className={`flex-1 py-1.5 text-sm font-bold transition-all rounded-xl ${formData.payment_type === type.id
                        ? 'bg-accent-600 text-white shadow-md'
                        : 'text-gray-400 hover:text-gray-600'
                        }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-gray-400 ml-1">เครดิต (วัน)</span>
                  <input type="number" value={formData.credit_days || 0} onChange={(e) => setFormData(p => ({ ...p, credit_days: Number(e.target.value) }))} className={`${classicInput} ${formData.payment_type === 1 ? 'bg-gray-100/50 border-gray-100 text-gray-300' : ''}`} disabled={formData.payment_type === 1} />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-gray-400 ml-1 uppercase">Due Date</span>
                  <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-2.5 h-[42px] flex items-center justify-center shadow-inner">
                    <span className="text-sm font-bold text-indigo-700 font-mono">{formatDisplayDate(dueDate)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-2 border-t border-gray-50 flex items-start gap-4 pt-8">
              <label className={`${sideLabel} mt-2`}>หมายเหตุ / Note</label>
              <textarea value={formData.note || ''} onChange={(e) => setFormData(p => ({ ...p, note: e.target.value }))} rows={2} className={`${classicInput} resize-none min-h-[80px] py-4 bg-gray-50/30 focus:bg-white`} placeholder="ระบุรายละเอียดเพิ่มเติม..." />
            </div>
          </div>

          {/* Tax Information Column (4 cols) */}
          <div className="xl:col-span-4">
            <div className="h-full bg-emerald-50/30 rounded-3xl p-8 border border-emerald-100 shadow-sm relative overflow-hidden flex flex-col">
              <div className="flex items-center gap-3 mb-8 border-b border-emerald-100 pb-5">
                <div className="p-2.5 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-100">
                  <TbReceiptTax size={24} />
                </div>
                <p className="text-lg font-bold text-emerald-900">ข้อมูลใบกำกับภาษี</p>
              </div>

              <div className="space-y-6 relative z-10 flex-1">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-emerald-600 ml-1">เลขที่ใบกำกับ</label>
                  <input type="text" value={formData.tax_invoice_no || ''} onChange={(e) => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))} className={`${classicInput} border-emerald-100 font-mono text-emerald-700`} placeholder="ระบุเลขที่..." />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-emerald-600 ml-1">อัตราภาษี (VAT %)</label>
                  <div className="flex p-1 bg-white border border-emerald-100 rounded-2xl shadow-inner">
                    {[7, 0].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, vat_rate: rate }))}
                        className={`flex-1 py-1.5 text-sm font-bold transition-all rounded-xl ${formData.vat_rate === rate
                          ? 'bg-emerald-600 text-white shadow-md'
                          : 'text-emerald-400 hover:text-emerald-600'
                          }`}
                      >
                        {rate}%
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-emerald-600 ml-1">วันที่ใบกำกับ</label>
                    <input type="date" value={formData.tax_invoice_date || ''} onChange={(e) => setFormData(p => ({ ...p, tax_invoice_date: e.target.value }))} className={`${classicInput} border-emerald-100`} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-emerald-600 ml-1">วันที่ได้รับ</label>
                    <input type="date" value={formData.tax_received_date || ''} onChange={(e) => setFormData(p => ({ ...p, tax_received_date: e.target.value }))} className={`${classicInput} border-emerald-100`} />
                  </div>
                </div>

                <div className="pt-6 mt-2 border-t border-emerald-100 flex flex-col gap-2">
                  <label className="text-[11px] font-bold text-emerald-500 uppercase tracking-widest ml-1">Document Status</label>
                  <div className="flex gap-2">
                    {[
                      { id: 'pending', label: 'รอบันทึก', bgColor: 'bg-amber-50', activeColor: 'bg-amber-500', borderColor: 'border-amber-100', text: 'text-amber-700' },
                      { id: 'recorded', label: 'เรียบร้อย', bgColor: 'bg-emerald-50', activeColor: 'bg-emerald-600', borderColor: 'border-emerald-100', text: 'text-emerald-700' },
                      { id: 'cancelled', label: 'ยกเลิก', bgColor: 'bg-rose-50', activeColor: 'bg-rose-500', borderColor: 'border-rose-100', text: 'text-rose-700' }
                    ].map((status) => (
                      <button
                        key={status.id}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, status: status.id as any }))}
                        className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl border transition-all active:scale-[0.98] ${formData.status === status.id
                            ? `${status.activeColor} text-white border-transparent shadow-lg shadow-${status.id === 'recorded' ? 'emerald' : status.id === 'cancelled' ? 'rose' : 'amber'}-100`
                            : `${status.bgColor} ${status.borderColor} ${status.text} opacity-60 hover:opacity-100`
                          }`}
                      >
                        <span className="text-[11px] font-black whitespace-nowrap">{status.label}</span>
                        {formData.status === status.id && (
                          <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CostInformationForm;
