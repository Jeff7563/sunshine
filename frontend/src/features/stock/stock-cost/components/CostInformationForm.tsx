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
  // 🎯 Easy to Read + Top Label Styling
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-bold transition-all shadow-sm text-gray-800";
  const requiredInput = `${classicInput}`;
  const topLabel = "block text-[14px] font-bold text-gray-800 mb-2 ml-1";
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

        <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-6 relative z-10">
          <div className="p-3 bg-accent-100 text-accent-700 rounded-2xl shadow-sm border border-accent-200">
            <TbCalculator size={28} />
          </div>
          <div>
            <h4 className="text-xl font-bold text-gray-800">บันทึกข้อมูลต้นทุนและภาษีซื้อมอเตอร์ไซค์</h4>
            <p className="text-xs text-gray-400 mt-1">Cost Valuation & Taxation Records</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 relative z-10">
          {/* Main Info Columns (8 cols) */}
          <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            
            <div className="space-y-6">
              <div className="flex flex-col">
                <label className={topLabel}>เลขที่รับต้นทุน</label>
                <div className="bg-gray-50 border border-gray-100 px-4 py-2.5 rounded-xl text-sm font-bold text-gray-400 shadow-inner">
                   {formData.cost_code || 'Auto-generated'}
                </div>
              </div>
              <div className="flex flex-col">
                <label className={topLabel}>วันที่ทำรายการ</label>
                <input type="date" value={formData.record_date} onChange={(e) => setFormData(p => ({ ...p, record_date: e.target.value }))} className={classicInput} />
              </div>
              <div className="flex flex-col">
                <label className={topLabel}>เลขใบรับสินค้า <span className="text-red-500">*</span></label>
                <div className="flex gap-1.5">
                  <input type="text" value={formData.receive_ref_no || ''} onChange={(e) => setFormData(p => ({ ...p, receive_ref_no: e.target.value }))} className={`${requiredInput} text-accent-700 uppercase font-mono`} placeholder="อ้างอิงใบรับรถ..." />
                  <button type="button" onClick={handleLookupReceive} className={lookupBtn}><FaMagnifyingGlass size={14} className="text-gray-400" /></button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="flex flex-col">
                    <label className={topLabel}>ใบส่งสินค้า</label>
                    <input type="text" value={formData.delivery_no || ''} onChange={(e) => setFormData(p => ({ ...p, delivery_no: e.target.value }))} className={classicInput} placeholder="DEL-0001" />
                 </div>
                 <div className="flex flex-col">
                    <label className={topLabel}>วันที่ส่งของ</label>
                    <input type="date" value={formData.delivery_date || ''} onChange={(e) => setFormData(p => ({ ...p, delivery_date: e.target.value }))} className={classicInput} />
                 </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex flex-col">
                <label className={topLabel}>สาขาที่รับสินค้า</label>
                <div className="flex gap-1.5">
                  <input type="text" readOnly value={branches.find(b => b.id === formData.branch_id)?.branch_name || ''} className={`${classicInput} cursor-pointer bg-gray-50/50`} placeholder="เลือกสาขา..." onClick={setBranchModalOpen} />
                  <button type="button" onClick={setBranchModalOpen} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                </div>
              </div>
              <div className="flex flex-col">
                <label className={topLabel}>พนักงานผู้รับ</label>
                <div className="flex gap-1.5">
                  <input type="text" readOnly value={formData.receiver_id || ''} className={`${classicInput} cursor-pointer bg-gray-50/50`} placeholder="เลือกพนักงาน..." onClick={setEmployeeModalOpen} />
                  <button type="button" onClick={setEmployeeModalOpen} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                </div>
              </div>
              <div className="flex flex-col">
                <label className={topLabel}>บริษัทผู้จำหน่าย (เจ้าหนี้)</label>
                <div className="flex gap-1.5">
                  <input type="text" readOnly value={formData.supplier_id || ''} className={`${classicInput} font-mono cursor-pointer bg-gray-50/50`} placeholder="รหัสเจ้าหนี้..." onClick={setCreditorModalOpen} />
                  <button type="button" onClick={setCreditorModalOpen} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="flex flex-col">
                    <label className={topLabel}>การจ่าย</label>
                    <div className="flex p-1 bg-gray-50 border border-gray-200 rounded-xl">
                      {[1, 2].map(id => (
                        <button key={id} onClick={() => setFormData(p => ({ ...p, payment_type: id as any }))} className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${formData.payment_type === id ? 'bg-accent-600 text-white shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                          {id === 1 ? 'เงินสด' : 'เครดิต'}
                        </button>
                      ))}
                    </div>
                 </div>
                 <div className="flex flex-col">
                    <label className={topLabel}>เครดิต (วัน)</label>
                    <input type="number" value={formData.credit_days || 0} onChange={(e) => setFormData(p => ({ ...p, credit_days: Number(e.target.value) }))} disabled={formData.payment_type === 1} className={`${classicInput} ${formData.payment_type === 1 ? 'bg-gray-50 border-gray-100 text-gray-200' : ''}`} />
                 </div>
              </div>
            </div>

            <div className="md:col-span-2 border-t border-gray-50 pt-8 flex flex-col gap-2">
               <label className={topLabel}>หมายเหตุ / Note</label>
               <textarea value={formData.note || ''} onChange={(e) => setFormData(p => ({ ...p, note: e.target.value }))} rows={2} className={`${classicInput} resize-none min-h-[80px] py-4 bg-gray-50/30 focus:bg-white`} placeholder="ระบุรายละเอียดเพิ่มเติม..." />
            </div>
          </div>

          {/* Tax Information Column (4 cols) */}
          <div className="xl:col-span-4">
            <div className="h-full bg-emerald-50/30 rounded-3xl p-8 border border-emerald-100 shadow-sm relative overflow-hidden flex flex-col">
              <div className="flex items-center gap-3 mb-8 border-b border-emerald-100 pb-5">
                <div className="p-2.5 bg-emerald-500 text-white rounded-xl shadow-lg">
                   <TbReceiptTax size={24} />
                </div>
                <p className="text-lg font-bold text-gray-800">ข้อมูลใบกำกับภาษี</p>
              </div>

              <div className="space-y-6 flex-1">
                 <div className="flex flex-col">
                    <label className={`${topLabel} text-emerald-600`}>เลขที่ใบกำกับ</label>
                    <input type="text" value={formData.tax_invoice_no || ''} onChange={(e) => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))} className={`${classicInput} border-emerald-100 font-mono text-emerald-700`} placeholder="ระบุเลขที่..." />
                 </div>
                 <div className="flex flex-col">
                    <label className={`${topLabel} text-emerald-600`}>อัตราภาษี (VAT %)</label>
                    <div className="flex p-1 bg-white border border-emerald-100 rounded-xl shadow-inner">
                      {[7, 0].map(v => (
                        <button key={v} onClick={() => setFormData(p => ({ ...p, vat_rate: v }))} className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${formData.vat_rate === v ? 'bg-emerald-600 text-white shadow-sm' : 'text-emerald-400 hover:text-emerald-600'}`}>
                          {v}%
                        </button>
                      ))}
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col">
                       <label className={`${topLabel} text-emerald-600`}>วันที่ใบกำกับ</label>
                       <input type="date" value={formData.tax_invoice_date || ''} onChange={(e) => setFormData(p => ({ ...p, tax_invoice_date: e.target.value }))} className={`${classicInput} border-emerald-100`} />
                    </div>
                    <div className="flex flex-col">
                       <label className={`${topLabel} text-emerald-600`}>วันที่ได้รับ</label>
                       <input type="date" value={formData.tax_received_date || ''} onChange={(e) => setFormData(p => ({ ...p, tax_received_date: e.target.value }))} className={`${classicInput} border-emerald-100`} />
                    </div>
                 </div>

                 <div className="pt-6 mt-2 border-t border-emerald-100 flex flex-col gap-4">
                    <div className="flex flex-col">
                       <label className={`${topLabel} text-indigo-900`}>Due Date (วันครบกำหนด)</label>
                       <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-2.5 h-[42px] flex items-center justify-center shadow-inner">
                         <span className="text-sm font-bold text-indigo-700 font-mono">{formatDisplayDate(dueDate)}</span>
                       </div>
                    </div>
                    <div className={`p-2.5 rounded-2xl border flex items-center transition-all ${formData.status === 'recorded' ? 'bg-emerald-100 border-emerald-300' : formData.status === 'cancelled' ? 'bg-rose-50 border-rose-100' : 'bg-amber-50 border-amber-100'}`}>
                      <select value={formData.status || 'pending'} onChange={(e) => setFormData(p => ({ ...p, status: e.target.value as any }))} className="bg-transparent outline-none flex-1 font-bold text-xs px-2 cursor-pointer appearance-none text-center">
                        <option value="pending">🟡 รอบันทึกข้อมูล</option>
                        <option value="recorded">🟢 บันทึกเรียบร้อย</option>
                        <option value="cancelled">🔴 ยกเลิกรายการ</option>
                      </select>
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
