import { FaMagnifyingGlass } from 'react-icons/fa6';
import { TbInfoCircle, TbCalculator, TbReceiptTax, TbFolder } from 'react-icons/tb';
import { FormInput, LookupInput } from '../../components/FormElements';
import type { StockCostFormData } from '../types';

interface CostInformationFormProps {
  formData: StockCostFormData;
  setFormData: React.Dispatch<React.SetStateAction<StockCostFormData>>;
  branches: Record<string, any>[];
  mockEmployees: Record<string, any>[];
  openReceiveModal: () => void;
  setBranchModalOpen: () => void;
  setEmployeeModalOpen: () => void;
  setCreditorModalOpen: () => void;
  dueDate: string;
  editingId?: number | null;
  userName: string;
}

const CostInformationForm = ({
  formData,
  setFormData,
  branches,
  openReceiveModal,
  setBranchModalOpen,
  setEmployeeModalOpen,
  setCreditorModalOpen,
  dueDate,
  editingId,
  userName,
}: CostInformationFormProps) => {
  // Helper to format date to DD/MM/YYYY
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

  const labelClass = "w-[160px] shrink-0 text-right text-base font-semibold text-gray-700 leading-tight";

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-xl shadow-gray-200/30 relative overflow-hidden transition-all">
        {/* Header decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-[100px] opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

        <div className="flex items-center gap-4 mb-10 border-b border-gray-50 pb-8 relative z-10">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl border border-orange-100 shadow-sm">
            <TbCalculator size={32} />
          </div>
          <div>
            <h4 className="text-xl font-semibold text-gray-800 tracking-tight">ข้อมูลหลักบันทึกต้นทุน</h4>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 relative z-10 items-start">
          {/* Main Document Section (8 cols) */}
          <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className={labelClass}>เลขที่ต้นทุน</label>
                <div className="flex-1 bg-white border border-slate-200 px-5 py-3 rounded-xl text-base font-bold text-slate-900 shadow-sm">
                  {formData.cost_code || 'ระบบรันอัตโนมัติ'}
                </div>
              </div>
              <FormInput
                label="วันที่บันทึก"
                type="date"
                value={formData.record_date}
                onChange={(e) => setFormData(p => ({ ...p, record_date: e.target.value }))}
                orientation="horizontal"
                labelWidth="w-[160px]"
              />
              <LookupInput
                label="เลขใบรับสินค้า *"
                value={formData.receive_ref_no || ''}
                onChange={e => setFormData(p => ({ ...p, receive_ref_no: e.target.value }))}
                onClick={openReceiveModal}
                orientation="horizontal"
                labelWidth="w-[160px]"
              />
              <FormInput
                label="เลขที่ใบส่งของ"
                value={formData.delivery_no || ''}
                onChange={(e) => setFormData(p => ({ ...p, delivery_no: e.target.value }))}
                orientation="horizontal"
                labelWidth="w-[160px]"
              />
              <FormInput
                label="วันที่ส่งของ"
                type="date"
                value={formData.delivery_date || ''}
                onChange={(e) => setFormData(p => ({ ...p, delivery_date: e.target.value }))}
                orientation="horizontal"
                labelWidth="w-[160px]"
              />
            </div>

            <div className="space-y-4">
              <LookupInput
                label="บันทึกที่สาขา"
                value={branches.find(b => b.id === formData.branch_id)?.branch_name || ''}
                onClick={setBranchModalOpen}
                icon={<TbFolder size={18} />}
                orientation="horizontal"
                labelWidth="w-[160px]"
              />
              <LookupInput
                label="ผู้รับสินค้า"
                value={formData.receiver_id || ''}
                onClick={setEmployeeModalOpen}
                icon={<TbFolder size={18} />}
                orientation="horizontal"
                labelWidth="w-[160px]"
              />
              <LookupInput
                label="รหัสเจ้าหนี้"
                value={formData.supplier_id ? `${formData.supplier_id} | ${formData.creditor_name || ''}` : ''}
                onClick={setCreditorModalOpen}
                icon={<TbFolder size={18} />}
                orientation="horizontal"
                labelWidth="w-[160px]"
              />
              <div className="flex items-center gap-4">
                <label className={labelClass}>ประเภทการชำระ</label>
                <div className="flex-1 flex p-1 bg-gray-50 border border-gray-200 rounded-2xl">
                  {[
                    { id: 1, label: 'เงินสด' },
                    { id: 2, label: 'เงินเชื่อ' }
                  ].map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, payment_type: type.id as 1 | 2 }))}
                      className={`flex-1 py-2 text-sm font-bold transition-all rounded-xl ${formData.payment_type === type.id
                        ? 'bg-orange-500 text-white shadow-md scale-[1.02]'
                        : 'text-gray-400 hover:text-orange-500 hover:bg-orange-50/30'
                        }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>
              <FormInput
                label="จำนวนวัน (วัน)"
                type="text"
                inputMode="numeric"
                value={formData.credit_days || 0}
                onChange={(e) => setFormData(p => ({ ...p, credit_days: Number(e.target.value.replace(/[^0-9]/g, '')) }))}
                disabled={formData.payment_type === 1}
                orientation="horizontal"
                labelWidth="w-[160px]"
              />
              <div className="flex items-center gap-4">
                <label className={labelClass}>วันครบกำหนด</label>
                <div className="flex-1 bg-gray-50 border border-gray-100 px-5 py-3 rounded-xl text-base font-semibold text-gray-500 italic">
                  {dueDate ? formatDisplayDate(dueDate) : '-'}
                </div>
              </div>
            </div>

            {/* Note spans full width of the 8-col section */}
            <div className="md:col-span-2 pt-0 mt-0">
              <div className="flex items-start gap-4">
                <label className={labelClass}>หมายเหตุ</label>
                <textarea value={formData.note || ''} onChange={(e) => setFormData(p => ({ ...p, note: e.target.value }))} rows={2} className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none font-semibold text-gray-900 transition-all shadow-sm resize-none min-h-[100px] bg-gray-50/30 focus:bg-white" />
              </div>
            </div>
          </div>

          {/* Tax Information Column (4 cols) */}
          <div className="xl:col-span-4">
            <div className="h-full bg-orange-50/20 rounded-[2.5rem] p-10 border border-orange-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col group/tax">
              <div className="absolute top-0 right-0 w-40 h-40 bg-orange-200 rounded-full blur-[80px] opacity-10 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

              <div className="flex items-center gap-4 mb-10 border-b border-orange-100/50 pb-6 relative z-10">
                <div className="p-3.5 bg-white text-orange-600 rounded-2xl border border-orange-100 shadow-sm transition-transform group-hover/tax:rotate-6">
                  <TbReceiptTax size={28} />
                </div>
                <div>
                  <p className="text-xl font-semibold text-gray-800 tracking-tight leading-none">ข้อมูลภาษีซื้อ</p>
                </div>
              </div>

              <div className="space-y-7 relative z-10 flex-1">
                <div className="space-y-2">
                  <label className="text-base font-semibold text-gray-700 ml-1">เลขใบกำกับภาษี</label>
                  <input
                    type="text"
                    value={formData.tax_invoice_no || ''}
                    onChange={(e) => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))}
                    className="w-full px-5 py-3 rounded-xl border border-orange-100 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white font-bold text-slate-900 uppercase shadow-sm transition-all"
                    placeholder="ระบุเลขใบกำกับ..."
                  />
                </div>

                <div className="flex flex-col gap-2 group/ti-field">
                  <label className="text-base font-semibold text-gray-700 ml-1">อัตราภาษี (VAT %)</label>
                  <div className="flex p-1 bg-white border border-orange-100 rounded-2xl shadow-inner">
                    {[7, 0].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, vat_rate: rate }))}
                        className={`flex-1 py-3 text-sm font-bold transition-all rounded-xl ${formData.vat_rate === rate
                          ? 'bg-orange-500 text-white shadow-md scale-[1.02]'
                          : 'text-orange-300 hover:text-orange-500 hover:bg-orange-50/50'
                          }`}
                      >
                        {rate === 7 ? 'VAT 7%' : 'Non-VAT (0%)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-orange-100/50">
                  <div className="grid grid-cols-1 gap-5">
                    <FormInput
                      label="ลงวันที่ใบกำกับ"
                      type="date"
                      value={formData.tax_invoice_date || ''}
                      onChange={e => setFormData(p => ({ ...p, tax_invoice_date: e.target.value }))}
                      className="!border-orange-100 focus:!border-orange-400 bg-white"
                    />
                    <FormInput
                      label="วันที่ได้รับจริง"
                      type="date"
                      value={formData.tax_received_date || ''}
                      onChange={e => setFormData(p => ({ ...p, tax_received_date: e.target.value }))}
                      className="!border-orange-100 focus:!border-orange-400 bg-white"
                    />
                  </div>
                </div>

                <div className="pt-8 mt-4 border-t border-orange-100/50 flex flex-col gap-3">
                  <label className="text-sm font-bold text-orange-600 uppercase tracking-widest ml-1 opacity-70">สถานะเอกสาร</label>
                  <div className="flex gap-2.5">
                    {[
                      { id: 'pending', label: 'รอดำเนินการ', activeColor: 'bg-orange-500', baseBg: 'bg-orange-50/50', baseText: 'text-orange-600', baseBorder: 'border-orange-100' },
                      { id: 'recorded', label: 'บันทึกแล้ว', activeColor: 'bg-emerald-600', baseBg: 'bg-emerald-50/50', baseText: 'text-emerald-600', baseBorder: 'border-emerald-100' },
                      { id: 'cancelled', label: 'ยกเลิก', activeColor: 'bg-rose-600', baseBg: 'bg-rose-50/50', baseText: 'text-rose-600', baseBorder: 'border-rose-100' }
                    ].map((status) => (
                      <button
                        key={status.id}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, status: status.id as 'recorded' | 'pending' | 'cancelled' }))}
                        className={`flex-1 flex flex-col items-center justify-center py-4 rounded-2xl border transition-all text-sm font-bold ${formData.status === status.id
                          ? `${status.activeColor} text-white border-transparent shadow-lg scale-[1.05]`
                          : `${status.baseBg} ${status.baseBorder} ${status.baseText} opacity-40 hover:opacity-100 hover:scale-[1.02]`
                          }`}
                      >
                        {status.label}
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
