import { FaBoxOpen, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbCurrencyBaht, TbFileDescription, TbReceiptTax, TbTruckDelivery, TbInfoCircle, TbCalculator } from 'react-icons/tb';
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
  const classicInput = "w-full px-4 py-2 rounded-xl border border-gray-300 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-medium transition-all shadow-sm text-gray-700";
  const requiredInput = `${classicInput} bg-amber-50/40 border-amber-200/60 focus:border-amber-500`;
  const classicLabel = "w-[130px] shrink-0 text-right text-[13px] font-bold text-slate-700 tracking-tight";
  const lookupBtn = "px-3 bg-gray-100 border border-gray-300 rounded-xl hover:bg-gray-200 flex items-center justify-center transition-all active:scale-95 shadow-sm";

  // Helper to format date to DD-MM-YYYY
  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr || dateStr === '-') return '-';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        // Assume YYYY-MM-DD from system
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-gray-50/30 p-8 flex flex-col gap-8 min-h-full">
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl shadow-gray-200/50 relative overflow-hidden transition-all">
        {/* Header decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2" />

        <div className="flex items-center gap-3 mb-8 border-b border-gray-50 pb-5 relative z-10">
          <div className="p-2.5 bg-accent-600 text-white rounded-xl shadow-lg shadow-accent-100">
            <TbCalculator size={22} />
          </div>
          <h4 className="text-base font-black text-gray-800 uppercase tracking-tight">บันทึกข้อมูลต้นทุนและภาษีซื้อมอเตอร์ไซค์</h4>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-x-12 gap-y-10 relative z-10">
          {/* Column 1 & 2 Container (Spans 2 columns) */}
          <div className="xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">

            {/* Left Portion: Document Info */}
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <label className={classicLabel}>เลขที่รับต้นทุน</label>
                <input
                  type="text"
                  readOnly
                  value={formData.cost_code ?? ''}
                  className={`${classicInput} bg-gray-50/80 text-accent-700 font-mono font-black border-dashed`}
                  placeholder="Auto-generated..."
                />
              </div>

              <div className="flex items-center gap-2">
                <label className={classicLabel}>วันที่ทำรายการ</label>
                <input
                  type="date"
                  value={formData.record_date ?? ''}
                  onChange={(e) => setFormData(p => ({ ...p, record_date: e.target.value }))}
                  className={classicInput}
                />
              </div>

              <div className="flex items-center gap-2">
                <label className={classicLabel}>เลขใบรับสินค้า <span className="text-red-500">*</span></label>
                <div className="flex-1 flex gap-1">
                  <input
                    type="text"
                    value={formData.receive_ref_no ?? ''}
                    onChange={(e) => setFormData(p => ({ ...p, receive_ref_no: e.target.value }))}
                    className={`${requiredInput} font-bold text-blue-600 uppercase`}
                    placeholder="อ้างอิงใบรับรถ..."
                  />
                  <button type="button" onClick={handleLookupReceive} className={lookupBtn}>
                    <FaMagnifyingGlass size={12} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className={classicLabel}>เลขที่ใบส่งสินค้า</label>
                <input
                  type="text"
                  value={formData.delivery_no ?? ''}
                  onChange={(e) => setFormData(p => ({ ...p, delivery_no: e.target.value }))}
                  className={classicInput}
                  placeholder="ระบุเลขที่ใบส่ง..."
                />
              </div>

              <div className="flex items-center gap-2">
                <label className={classicLabel}>วันที่ส่งของ</label>
                <input
                  type="date"
                  value={formData.delivery_date ?? ''}
                  onChange={(e) => setFormData(p => ({ ...p, delivery_date: e.target.value }))}
                  className={classicInput}
                />
              </div>
            </div>

            {/* Right Portion: Supplier & Financial Terms */}
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <label className={classicLabel}>สาขาที่รับสินค้า</label>
                <div className="flex-1 flex gap-1">
                  <input
                    type="text"
                    readOnly
                    value={branches.find(b => b.id === formData.branch_id)?.branch_name || ''}
                    className={`${classicInput} truncate cursor-pointer bg-gray-50/50`}
                    placeholder="เลือกสาขา..."
                    onClick={setBranchModalOpen}
                  />
                  <button type="button" onClick={setBranchModalOpen} className={lookupBtn}>
                    <FaBoxOpen size={12} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className={classicLabel}>พนักงานผู้รับ</label>
                <div className="flex-1 flex gap-1">
                  <input
                    type="text"
                    readOnly
                    value={formData.receiver_id ?? ''}
                    className={`${classicInput} cursor-pointer bg-gray-50/50`}
                    placeholder="เลือกพนักงาน..."
                    onClick={setEmployeeModalOpen}
                  />
                  <button type="button" onClick={setEmployeeModalOpen} className={lookupBtn}>
                    <FaBoxOpen size={12} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className={classicLabel}>บริษัทผู้จำหน่าย</label>
                <div className="flex-1 flex gap-1">
                  <input
                    type="text"
                    readOnly
                    value={formData.supplier_id ?? ''}
                    className={`${classicInput} font-mono cursor-pointer bg-gray-50/50`}
                    placeholder="รหัสเจ้าหนี้..."
                    onClick={setCreditorModalOpen}
                  />
                  <button type="button" onClick={setCreditorModalOpen} className={lookupBtn}>
                    <FaBoxOpen size={12} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className={classicLabel}>ประเภทการจ่าย</label>
                <div className="flex-1 flex p-0.5 bg-gray-50 border border-gray-200 rounded-xl overflow-hidden shadow-sm h-[38px]">
                  {[
                    { id: 1, label: 'เงินสด' },
                    { id: 2, label: 'เครดิต' }
                  ].map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, payment_type: type.id as any }))}
                      className={`flex-1 text-xs font-black transition-all rounded-lg ${formData.payment_type === type.id
                        ? 'bg-accent-600 text-white shadow-md'
                        : 'text-gray-400 hover:bg-white'
                        }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className={classicLabel}>เครดิต (วัน)</label>
                <input
                  type="number"
                  value={formData.credit_days ?? 0}
                  onChange={(e) => setFormData(p => ({ ...p, credit_days: Number(e.target.value) }))}
                  className={`${classicInput} ${formData.payment_type === 1 ? 'bg-gray-100/50 opacity-60' : ''} h-[38px]`}
                  disabled={formData.payment_type === 1}
                />
              </div>

              <div className="flex items-center gap-2">
                <label className={classicLabel}>วันครบกำหนด</label>
                <div className="flex-1 bg-indigo-50/80 border border-indigo-100 rounded-xl px-4 flex items-center justify-between shadow-inner h-[38px]">
                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">due date</span>
                  <span className="text-sm font-black text-indigo-700 font-mono tracking-tight">
                    {formatDisplayDate(dueDate)}
                  </span>
                </div>
              </div>
            </div>

            <div className="md:col-span-2 border-t border-gray-50 flex items-start gap-4">
              <div className="flex items-center gap-2 w-[130px] shrink-0 justify-end mt-2">
                <TbInfoCircle className="text-gray-400" size={16} />
                <label className="text-[13px] font-bold text-slate-700 tracking-tight">หมายเหตุ</label>
              </div>
              <textarea
                value={formData.note ?? ''}
                onChange={(e) => setFormData(p => ({ ...p, note: e.target.value }))}
                rows={2}
                className={`${classicInput} resize-none min-h-[60px] py-3 flex-1 bg-gray-50/50 focus:bg-white`}
                placeholder="ระบุรายละเอียดเพิ่มเติม..."
              />
            </div>
          </div>

          {/* Column 3: Tax Section & Status */}
          <div className="space-y-5">
            <div className="border-2 border-emerald-100 rounded-3xl p-6 bg-gradient-to-br from-emerald-50/50 to-white shadow-sm relative overflow-hidden h-full flex flex-col">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />

              <div className="flex items-center gap-3 mb-5 relative z-10 border-b border-emerald-100 pb-3">
                <div className="p-2 bg-emerald-600 text-white rounded-lg shadow-lg">
                  <TbReceiptTax size={20} />
                </div>
                <p className="text-[14px] font-bold text-emerald-900 tracking-widest lowercase">vat information</p>
              </div>

              <div className="space-y-5 relative z-10 flex-1">
                <div className="flex items-center gap-2">
                  <label className="w-24 text-right text-[12px] font-bold text-emerald-800">เลขที่ใบกำกับ</label>
                  <input
                    type="text"
                    value={formData.tax_invoice_no ?? ''}
                    onChange={(e) => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))}
                    className={`${classicInput} flex-1 border-emerald-200 font-mono text-emerald-700`}
                    placeholder="ระบุเลขที่..."
                  />
                </div>

                <div className="flex items-center gap-2">
                  <label className="w-24 text-right text-[12px] font-bold text-emerald-800">Vat Rate (%)</label>
                  <div className="flex-1 flex p-1 bg-white border border-emerald-200 rounded-xl overflow-hidden shadow-sm">
                    {[7, 0].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, vat_rate: rate }))}
                        className={`flex-1 py-1.5 text-xs font-black transition-all rounded-lg ${formData.vat_rate === rate
                          ? 'bg-emerald-600 text-white shadow-md'
                          : 'text-emerald-400 hover:bg-emerald-50'
                          }`}
                      >
                        {rate}%
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="w-24 text-right text-[12px] font-bold text-emerald-800">วันที่ใบกำกับ</label>
                  <input
                    type="date"
                    value={formData.tax_invoice_date ?? ''}
                    onChange={(e) => setFormData(p => ({ ...p, tax_invoice_date: e.target.value }))}
                    className={`${classicInput} flex-1 border-emerald-200`}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <label className="w-24 text-right text-[12px] font-bold text-emerald-800">วันที่ได้รับ</label>
                  <input
                    type="date"
                    value={formData.tax_received_date ?? ''}
                    onChange={(e) => setFormData(p => ({ ...p, tax_received_date: e.target.value }))}
                    className={`${classicInput} flex-1 border-emerald-200`}
                  />
                </div>

                <div className="pt-4 mt-2 border-t border-emerald-100 flex flex-col gap-2">
                  <span className="text-[10px] font-black text-emerald-600/50 uppercase tracking-widest pl-1">Document Status</span>
                  <div className={`p-2 rounded-xl border flex items-center gap-3 transition-all ${formData.status === 'recorded' ? 'bg-emerald-100 border-emerald-300 text-emerald-700' :
                    formData.status === 'cancelled' ? 'bg-rose-50 border-rose-200 text-rose-700' :
                      'bg-amber-50 border-amber-200 text-amber-700'
                    }`}>
                    <select
                      value={formData.status ?? 'pending'}
                      onChange={(e) => setFormData(p => ({ ...p, status: e.target.value as any }))}
                      className="bg-transparent outline-none flex-1 font-black text-xs px-2 cursor-pointer uppercase"
                    >
                      <option value="pending">🟡 รอบันทึก</option>
                      <option value="recorded">🟢 บันทึกแล้ว</option>
                      <option value="cancelled">🔴 ยกเลิก</option>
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
