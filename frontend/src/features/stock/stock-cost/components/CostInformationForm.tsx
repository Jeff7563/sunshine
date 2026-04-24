import { FaMagnifyingGlass } from 'react-icons/fa6';
import { TbCurrencyBaht, TbFileDescription, TbReceiptTax, TbUserCircle } from 'react-icons/tb';
import { LookupField } from '../../components';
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
}: CostInformationFormProps) => {
  const inputClass = "w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-medium transition-all shadow-sm text-gray-700";
  const labelClass = "text-[12px] font-bold text-gray-600 tracking-tight ml-0.5 mb-1.5 block";
  const containerClass = "bg-white/80 rounded-2xl p-6 border border-gray-100 shadow-sm transition-all";
  
  return (
    <div className="bg-gray-50/50 p-8 flex flex-col gap-8 text-pretty shrink-0 min-h-full">
      
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Primary Document Data (Wider) */}
        <div className="xl:col-span-7 space-y-6">
          <div className="flex items-center gap-3 mb-2 underline-offset-8">
            <div className="p-2 bg-accent-100/50 text-accent-600 rounded-xl shadow-inner">
              <TbFileDescription size={20} />
            </div>
            <h4 className="text-lg font-bold text-gray-800 tracking-tight">ข้อมูลเอกสารและแหล่งที่มา</h4>
          </div>

          <div className={containerClass}>
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>เลขที่ต้นทุน (Auto)</label>
                  <input
                    type="text"
                    readOnly
                    value={formData.cost_code}
                    className={`${inputClass} bg-gray-50/50 text-accent-700 font-black border-dashed`}
                    placeholder="รหัสระบบ..."
                  />
                </div>

                <div>
                  <label className={labelClass}>เลขใบรับสินค้ารถยนต์ <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.receive_code}
                      onChange={(e) => setFormData(p => ({ ...p, receive_code: e.target.value }))}
                      className={`${inputClass} pr-10 font-bold text-blue-600 border-blue-200 focus:border-blue-500`}
                      placeholder="ป้อน หรือ กดแว่นขยาย..."
                    />
                    <button
                      type="button"
                      onClick={() => handleLookupReceive()}
                      className="absolute right-1 top-1/2 -translate-y-1/2 px-2 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all active:scale-95"
                    >
                      <FaMagnifyingGlass size={12} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                <div>
                  <label className={labelClass}>สาขาที่รับสินค้า</label>
                  <LookupField
                    label="สาขา"
                    value={branches.find(b => b.id === formData.branch_id)?.branch_name || ''}
                    placeholder="เลือกสาขา..."
                    onClick={setBranchModalOpen}
                    customClass={`${inputClass} border-r-0 rounded-r-none`}
                    hideLabel
                  />
                </div>

                <div>
                  <label className={labelClass}>พนักงานผู้รับรถ</label>
                  <LookupField
                    label="พนักงาน"
                    value={formData.receiver_code}
                    placeholder="เลือกพนักงาน..."
                    onClick={setEmployeeModalOpen}
                    customClass={`${inputClass} border-r-0 rounded-r-none`}
                    hideLabel
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className={labelClass}>รหัสและชื่อบริษัทผู้จำหน่าย</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <LookupField
                    label="เจ้าหนี้"
                    value={formData.creditor_code}
                    placeholder="รหัส..."
                    onClick={setCreditorModalOpen}
                    customClass={`${inputClass} font-mono border-r-0 rounded-r-none`}
                    hideLabel
                  />
                  <input
                    type="text"
                    readOnly
                    value={formData.creditor_name}
                    className={`${inputClass} bg-gray-50/50 text-gray-500 italic h-full`}
                    placeholder="ชื่อบริษัทผู้จำหน่าย..."
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <label className={labelClass}>หมายเหตุเพิ่มเติม (Notes)</label>
                <textarea
                  value={formData.note}
                  onChange={(e) => setFormData(p => ({ ...p, note: e.target.value }))}
                  rows={2}
                  className={`${inputClass} resize-none min-h-[80px]`}
                  placeholder="ระบุรายละเอียดการบันทึกต้นทุน หรือข้อมูลอ้างอิงอื่นๆ..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Financial & Tax */}
        <div className="xl:col-span-5 space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100/50 text-blue-600 rounded-xl shadow-inner">
              <TbCurrencyBaht size={20} />
            </div>
            <h4 className="text-lg font-bold text-gray-800 tracking-tight">วันที่และเงื่อนไขการเงิน</h4>
          </div>

          <div className={containerClass}>
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>วันที่บันทึกเอกสาร</label>
                  <input type="date" value={formData.cost_date} onChange={(e) => setFormData(p => ({ ...p, cost_date: e.target.value }))} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>เงื่อนไขการชำระ</label>
                  <select
                    value={formData.payment_type}
                    onChange={(e) => setFormData(p => ({ ...p, payment_type: e.target.value as any }))}
                    className={`${inputClass} bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_0.75rem_center] bg-[length:1.25em_1.25em] appearance-none`}
                  >
                    <option value="cash">เงินสด</option>
                    <option value="credit">เงินเชื่อ</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                <div>
                  <label className={labelClass}>ระยะเวลาเครดิต (วัน)</label>
                  <input
                    type="number"
                    value={formData.credit_days || 0}
                    onChange={(e) => setFormData(p => ({ ...p, credit_days: Number(e.target.value) }))}
                    className={`${inputClass} ${formData.payment_type === 'cash' ? 'bg-gray-100 opacity-50' : ''}`}
                    disabled={formData.payment_type === 'cash'}
                  />
                </div>
                <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TbUserCircle className="text-indigo-400" size={18} />
                    <span className="text-[10px] font-black text-indigo-400 uppercase">กำหนดชำระ</span>
                  </div>
                  <span className="text-sm font-black text-indigo-700">{dueDate || '-'}</span>
                </div>
              </div>

              <div className="pt-4 mt-2 border-t border-gray-100">
                <div className="bg-emerald-50/30 border border-emerald-100 rounded-2xl p-5 relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 text-emerald-100/30 rotate-12">
                    <TbReceiptTax size={80} />
                  </div>
                  <div className="flex items-center gap-2 mb-4 relative z-10 border-b border-emerald-100/50 pb-2">
                    <TbReceiptTax className="text-emerald-600" size={18} />
                    <span className="text-sm font-bold text-emerald-900 tracking-tight">ข้อมูลภาษีซื้อ (Purchase Tax)</span>
                  </div>

                  <div className="space-y-4 relative z-10">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] font-bold text-emerald-700 uppercase mb-1 block">เลขที่ใบกำกับ</label>
                        <input type="text" value={formData.tax_invoice_no} onChange={(e) => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))} className={`${inputClass} border-emerald-200 focus:ring-emerald-500/10 font-mono`} placeholder="TAX-XXXX" />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-emerald-700 uppercase mb-1 block">วันที่ใบกำกับ</label>
                        <input type="date" value={formData.tax_invoice_date} onChange={(e) => setFormData(p => ({ ...p, tax_invoice_date: e.target.value }))} className={`${inputClass} border-emerald-200 focus:ring-emerald-500/10`} />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-emerald-700 uppercase mb-1 block">อัตราภาษีมูลค่าเพิ่ม (%)</label>
                      <div className="flex gap-2">
                        <div className="flex-[2] relative">
                          <select
                            value={formData.vat_rate}
                            onChange={(e) => setFormData(p => ({ ...p, vat_rate: Number(e.target.value) }))}
                            className={`${inputClass} border-emerald-200 font-bold bg-white appearance-none pr-8 truncate`}
                          >
                            <option value={7}>VAT มาตรฐาน</option>
                            <option value={0}>ยกเว้นภาษี</option>
                          </select>
                          <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-500">
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                          </div>
                        </div>
                        <input
                          type="number"
                          step="0.01"
                          value={formData.vat_rate}
                          onChange={(e) => setFormData(p => ({ ...p, vat_rate: Number(e.target.value) }))}
                          className={`${inputClass} border-emerald-200 flex-1 text-right font-black text-emerald-700 min-w-[70px]`}
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <label className={labelClass}>สถานะการบันทึกเอกสาร</label>
                <div className={`p-1.5 rounded-xl border flex items-center gap-3 transition-all ${formData.status === 'recorded' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' :
                  formData.status === 'cancelled' ? 'bg-rose-50 border-rose-100 text-rose-700' :
                    'bg-amber-50 border-amber-100 text-amber-700'
                  }`}>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData(p => ({ ...p, status: e.target.value as any }))}
                    className="bg-transparent outline-none flex-1 font-bold text-sm px-2 cursor-pointer"
                  >
                    <option value="pending">รอบันทึก</option>
                    <option value="recorded">บันทึกแล้ว</option>
                    <option value="cancelled">ยกเลิก</option>
                  </select>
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
