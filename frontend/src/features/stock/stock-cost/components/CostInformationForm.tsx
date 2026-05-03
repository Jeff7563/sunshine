import { FaMagnifyingGlass } from 'react-icons/fa6';
import { TbInfoCircle, TbCalculator, TbReceiptTax, TbFolder } from 'react-icons/tb';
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
  // ?? Premium Standard Styling
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-900 transition-all shadow-sm";
  const requiredInput = `${classicInput}`;
  const sideLabel = "w-[144px] shrink-0 text-right text-base font-semibold text-gray-700 leading-tight";
  const lookupBtn = "w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0";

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
            <h4 className="text-xl font-semibold text-gray-800 tracking-tight">ข้อมูลหลักบันทึกต้นทุน</h4>
            <p className="text-[11px] font-semibold text-gray-400 mt-1 uppercase tracking-widest">ระบุรายละเอียดการรับสินค้าและเจ้าหนี้เพื่อบันทึกต้นทุนรายคัน</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 relative z-10">
          {/* Main Document Section (8 cols) */}
          <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <label className={sideLabel}>เลขที่ต้นทุน</label>
                <div className="flex-1 bg-gray-50 border border-gray-100 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-400 shadow-inner">
                  {formData.cost_code || 'ระบบจะรันเลขให้อัตโนมัติ'}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>วันที่บันทึก</label>
                <input type="date" value={formData.record_date} onChange={(e) => setFormData(p => ({ ...p, record_date: e.target.value }))} className={classicInput} />
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>เลขใบรับสินค้า <span className="text-red-500">*</span></label>
                <div className="flex-1 flex">
                  <input type="text" value={formData.receive_ref_no || ''} onChange={(e) => setFormData(p => ({ ...p, receive_ref_no: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-900 transition-all shadow-sm text-indigo-600 uppercase rounded-r-none border-r-0" />
                  <button type="button" onClick={handleLookupReceive} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><FaMagnifyingGlass size={18} /></button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>เลขที่ใบส่งของ</label>
                <input type="text" value={formData.delivery_no || ''} onChange={(e) => setFormData(p => ({ ...p, delivery_no: e.target.value }))} className={classicInput} />
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>วันที่ส่งของ</label>
                <input type="date" value={formData.delivery_date || ''} onChange={(e) => setFormData(p => ({ ...p, delivery_date: e.target.value }))} className={classicInput} />
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <label className={sideLabel}>บันทึกที่สาขา</label>
                <div className="flex-1 flex">
                  <input type="text" readOnly value={branches.find(b => b.id === formData.branch_id)?.branch_name || ''} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-900 transition-all shadow-sm cursor-pointer bg-gray-50/50 caret-transparent rounded-r-none border-r-0" onClick={setBranchModalOpen} />
                  <button type="button" onClick={setBranchModalOpen} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>ผู้รับสินค้า</label>
                <div className="flex-1 flex">
                  <input type="text" readOnly value={formData.receiver_id || ''} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-900 transition-all shadow-sm cursor-pointer bg-gray-50/50 caret-transparent rounded-r-none border-r-0" onClick={setEmployeeModalOpen} />
                  <button type="button" onClick={setEmployeeModalOpen} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>รหัสเจ้าหนี้</label>
                <div className="flex-1 flex">
                  <input type="text" readOnly value={formData.supplier_id || ''} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-900 transition-all shadow-sm cursor-pointer bg-gray-50/50 caret-transparent rounded-r-none border-r-0" onClick={setCreditorModalOpen} />
                  <button type="button" onClick={setCreditorModalOpen} className={lookupBtn}><TbFolder size={18} /></button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className={sideLabel}>ประเภทการชำระ</label>
                <div className="flex-1 flex p-1 bg-gray-50 border border-gray-200 rounded-2xl">
                  {[
                    { id: 1, label: 'เงินสด' },
                    { id: 2, label: 'เงินเชื่อ' }
                  ].map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, payment_type: type.id as any }))}
                      className={`flex-1 py-1.5 text-sm font-semibold transition-all rounded-xl ${formData.payment_type === type.id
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
                  <span className="text-[10px] font-semibold text-gray-400 ml-1">จำนวนวัน (วัน)</span>
                  <input type="text" inputMode="numeric" value={formData.credit_days || 0} onChange={(e) => setFormData(p => ({ ...p, credit_days: Number(e.target.value.replace(/[^0-9]/g, '')) }))} className={`${classicInput} ${formData.payment_type === 1 ? 'bg-gray-100/50 border-gray-100 text-gray-300' : ''}`} disabled={formData.payment_type === 1} />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-semibold text-gray-400 ml-1">วันครบกำหนด</span>
                  <div className="bg-gray-50 border border-gray-100 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-400 shadow-inner h-[42px] flex items-center">
                    {dueDate ? formatDisplayDate(dueDate) : '-'}
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-2 border-t border-gray-50 flex items-start gap-4 pt-8">
              <label className={`${sideLabel} mt-2`}>หมายเหตุ</label>
              <textarea value={formData.note || ''} onChange={(e) => setFormData(p => ({ ...p, note: e.target.value }))} rows={2} className={`${classicInput} resize-none min-h-[80px] py-4 bg-gray-50/30 focus:bg-white`} />
            </div>
          </div>

          {/* Tax Information Column (4 cols) */}
          <div className="xl:col-span-4">
            <div className="h-full bg-emerald-50/30 rounded-3xl p-8 border border-emerald-100 shadow-sm relative overflow-hidden flex flex-col">
              <div className="flex items-center gap-3 mb-8 border-b border-emerald-100 pb-5">
                <div className="p-2.5 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-100">
                  <TbReceiptTax size={24} />
                </div>
                <p className="text-lg font-semibold text-emerald-900">ข้อมูลภาษีซื้อ</p>
              </div>

              <div className="space-y-6 relative z-10 flex-1">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-semibold text-emerald-600 ml-1">เลขใบกำกับภาษี</label>
                  <input type="text" value={formData.tax_invoice_no || ''} onChange={(e) => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))} className={`${classicInput} border-emerald-100 text-emerald-700`} />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-semibold text-emerald-600 ml-1">อัตราภาษี (VAT %)</label>
                  <div className="flex p-1 bg-white border border-emerald-100 rounded-2xl shadow-inner">
                    {[7, 0].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, vat_rate: rate }))}
                        className={`flex-1 py-1.5 text-sm font-semibold transition-all rounded-xl ${formData.vat_rate === rate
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
                    <label className="text-[11px] font-semibold text-emerald-600 ml-1">ลงวันที่ใบกำกับ</label>
                    <input type="date" value={formData.tax_invoice_date || ''} onChange={(e) => setFormData(p => ({ ...p, tax_invoice_date: e.target.value }))} className={`${classicInput} border-emerald-100`} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold text-emerald-600 ml-1">วันที่ได้รับจริง</label>
                    <input type="date" value={formData.tax_received_date || ''} onChange={(e) => setFormData(p => ({ ...p, tax_received_date: e.target.value }))} className={`${classicInput} border-emerald-100`} />
                  </div>
                </div>

                <div className="pt-6 mt-2 border-t border-emerald-100 flex flex-col gap-2">
                  <label className="text-[11px] font-semibold text-emerald-500 uppercase tracking-widest ml-1">สถานะเอกสาร</label>
                  <div className="flex gap-2">
                    {[
                      { id: 'pending', label: 'รอดำเนินการ', bgColor: 'bg-amber-50', activeColor: 'bg-amber-500', borderColor: 'border-amber-100', text: 'text-amber-700' },
                      { id: 'recorded', label: 'บันทึกแล้ว', bgColor: 'bg-emerald-50', activeColor: 'bg-emerald-600', borderColor: 'border-emerald-100', text: 'text-emerald-700' },
                      { id: 'cancelled', label: 'ยกเลิก', bgColor: 'bg-rose-50', activeColor: 'bg-rose-500', borderColor: 'border-rose-100', text: 'text-rose-700' }
                    ].map((status) => (
                      <button
                        key={status.id}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, status: status.id as any }))}
                        className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl border transition-all  ${formData.status === status.id
                            ? `${status.activeColor} text-white border-transparent shadow-lg shadow-${status.id === 'recorded' ? 'emerald' : status.id === 'cancelled' ? 'rose' : 'amber'}-100`
                            : `${status.bgColor} ${status.borderColor} ${status.text} opacity-60 hover:opacity-100`
                          }`}
                      >
                        <span className="text-[11px] font-semibold whitespace-nowrap">{status.label}</span>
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
