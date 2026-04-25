import { FaMagnifyingGlass } from 'react-icons/fa6';
import { TbCurrencyBaht, TbFileDescription, TbReceiptTax, TbUserCircle, TbTruckDelivery, TbInfoCircle, TbChevronRight } from 'react-icons/tb';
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
  const inputClass = "w-full px-4 py-2 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-medium transition-all shadow-sm text-gray-700";
  const requiredInput = `${inputClass} bg-amber-50/40 border-amber-200/60 focus:border-amber-500`;
  const labelClass = "text-[14px] font-bold text-slate-700 tracking-tight ml-0.5 mb-1.5 block";
  const containerClass = "bg-white/80 rounded-3xl p-8 border border-gray-100 shadow-xl shadow-gray-200/50 transition-all";

  return (
    <div className="bg-gray-50/50 p-8 flex flex-col gap-8 text-pretty shrink-0 min-h-full">

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

        {/* Left Column: Primary Document Data */}
        <div className="xl:col-span-7 space-y-6">
          <div className="flex items-center gap-4 mb-4 underline-offset-8">
            <div className="p-2.5 bg-accent-100/50 text-accent-600 rounded-xl shadow-inner">
              <TbFileDescription size={24} />
            </div>
            <h4 className="text-xl font-bold text-slate-800 tracking-tight">ข้อมูลส่วนหัวเอกสาร</h4>
          </div>

          <div className={containerClass}>
            <div className="space-y-6">
              {/* Document Codes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>เลขที่รับต้นทุน</label>
                  <input
                    type="text"
                    readOnly
                    value={formData.cost_code}
                    className={`${inputClass} bg-gray-50/50 text-accent-700 font-black border-dashed`}
                    placeholder="Auto-generated..."
                  />
                </div>

                <div>
                  <label className={labelClass}>เลขใบรับสินค้ารถยนต์<span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.receive_code}
                      onChange={(e) => setFormData(p => ({ ...p, receive_code: e.target.value }))}
                      className={`${requiredInput} pr-10 font-bold text-blue-600 border-blue-200 focus:border-blue-500`}
                      placeholder="อ้างอิงใบรับรถ..."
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

              {/* Branch and Employee */}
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

              {/* Supplier Info */}
              <div className="pt-2">
                <label className={labelClass}>บริษัทผู้จำหน่าย</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <LookupField
                    label="เจ้าหนี้"
                    value={formData.creditor_code}
                    placeholder="รหัสเจ้าหนี้..."
                    onClick={setCreditorModalOpen}
                    customClass={`${inputClass} font-mono border-r-0 rounded-r-none`}
                    hideLabel
                  />
                  <input
                    type="text"
                    readOnly
                    value={formData.creditor_name}
                    className={`${inputClass} bg-gray-50/50 text-gray-500 italic h-full`}
                    placeholder="ชื่อบริษัท..."
                  />
                </div>
              </div>

              {/* Delivery Info - Crucial for DB completeness */}
              <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2 mb-4 bg-gray-50 w-fit px-3 py-1 rounded-lg">
                  <TbTruckDelivery size={16} className="text-gray-400" />
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">ข้อมูลการส่งสินค้า</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className={labelClass}>เลขที่ใบส่งสินค้า</label>
                    <input
                      type="text"
                      value={formData.delivery_no}
                      onChange={(e) => setFormData(p => ({ ...p, delivery_no: e.target.value }))}
                      className={inputClass}
                      placeholder="ระบุเลขที่ใบส่งสินค้า..."
                    />
                  </div>
                  <div>
                    <label className={labelClass}>วันที่ส่งของ</label>
                    <input
                      type="date"
                      value={formData.delivery_date}
                      onChange={(e) => setFormData(p => ({ ...p, delivery_date: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="pt-4 border-t border-gray-100">
                <label className={labelClass}>หมายเหตุ</label>
                <textarea
                  value={formData.note}
                  onChange={(e) => setFormData(p => ({ ...p, note: e.target.value }))}
                  rows={2}
                  className={`${inputClass} resize-none min-h-[60px]`}
                  placeholder="ระบุรายละเอียดเพิ่มเติม..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Financial & Tax */}
        <div className="xl:col-span-5 space-y-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-2.5 bg-blue-100/50 text-blue-600 rounded-xl shadow-inner">
              <TbCurrencyBaht size={24} />
            </div>
            <h4 className="text-xl font-bold text-slate-800 tracking-tight">เงื่อนไขการเงิน</h4>
          </div>

          <div className={containerClass}>
            <div className="space-y-6">
              {/* Record Date & Payment Type */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>วันที่ทำรายการ</label>
                  <input
                    type="date"
                    value={formData.cost_date}
                    onChange={(e) => setFormData(p => ({ ...p, cost_date: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>ประเภทการจ่ายเงิน</label>
                  <select
                    value={formData.payment_type}
                    onChange={(e) => setFormData(p => ({ ...p, payment_type: Number(e.target.value) as any }))}
                    className={`${inputClass} bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_0.75rem_center] bg-[length:1.25em_1.25em] appearance-none`}
                  >
                    <option value={1}>เงินสด</option>
                    <option value={2}>เครดิต</option>
                  </select>
                </div>
              </div>

              {/* Credit Days and Due Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                <div>
                  <label className={labelClass}>เครดิต (จำนวนวัน)</label>
                  <input
                    type="number"
                    value={formData.credit_days || 0}
                    onChange={(e) => setFormData(p => ({ ...p, credit_days: Number(e.target.value) }))}
                    className={`${inputClass} ${formData.payment_type === 1 ? 'bg-gray-100 opacity-50' : ''}`}
                    disabled={formData.payment_type === 1}
                  />
                </div>
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 flex items-center justify-between shadow-inner">
                  <div className="flex items-center gap-2">
                    <TbUserCircle className="text-indigo-400" size={18} />
                    <span className="text-[10px] font-black text-indigo-400 uppercase">ครบกำหนด</span>
                  </div>
                  <span className="text-sm font-black text-indigo-700">{dueDate || '-'}</span>
                </div>
              </div>

              {/* Purchase Tax Section */}
              <div className="pt-4 border-t border-gray-100">
                <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-5 relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 text-emerald-100/20 rotate-12 pointer-events-none">
                    <TbReceiptTax size={100} />
                  </div>

                  <div className="flex items-center gap-3 mb-6 relative z-10 border-b border-emerald-100 pb-3">
                    <div className="p-2 bg-emerald-600 text-white rounded-lg shadow-lg">
                      <TbReceiptTax className="w-5 h-5" />
                    </div>
                    <span className="text-[14px] font-black text-emerald-900 tracking-tight uppercase tracking-widest">ข้อมูลภาษีซื้อ</span>
                  </div>

                  <div className="space-y-4 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-emerald-700 uppercase mb-1 block">เลขที่ใบกำกับภาษี</label>
                        <input
                          type="text"
                          value={formData.tax_invoice_no}
                          onChange={(e) => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))}
                          className={`${inputClass} border-emerald-200 font-mono`}
                          placeholder="ระบุเลขที่..."
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-emerald-700 uppercase mb-1 block">Vat Rate (%)</label>
                        <select
                          value={formData.vat_rate}
                          onChange={(e) => setFormData(p => ({ ...p, vat_rate: Number(e.target.value) }))}
                          className={`${inputClass} border-emerald-200 font-bold bg-white text-emerald-700`}
                        >
                          <option value={7}>7%</option>
                          <option value={0}>0%</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-emerald-700 uppercase mb-1 block">วันที่ในใบกำกับภาษี</label>
                        <input
                          type="date"
                          value={formData.tax_invoice_date}
                          onChange={(e) => setFormData(p => ({ ...p, tax_invoice_date: e.target.value }))}
                          className={`${inputClass} border-emerald-200`}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-emerald-700 uppercase mb-1 block">วันที่ได้รับใบกำกับภาษี</label>
                        <input
                          type="date"
                          value={formData.tax_received_date}
                          onChange={(e) => setFormData(p => ({ ...p, tax_received_date: e.target.value }))}
                          className={`${inputClass} border-emerald-200`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Document Status */}
              <div className="pt-2">
                <label className={labelClass}>สถานะเอกสาร</label>
                <div className={`p-2 rounded-xl border flex items-center gap-3 transition-all ${formData.status === 'recorded' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                  formData.status === 'cancelled' ? 'bg-rose-50 border-rose-200 text-rose-700' :
                    'bg-amber-50 border-amber-200 text-amber-700'
                  }`}>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData(p => ({ ...p, status: e.target.value as any }))}
                    className="bg-transparent outline-none flex-1 font-black text-sm px-2 cursor-pointer uppercase"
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
