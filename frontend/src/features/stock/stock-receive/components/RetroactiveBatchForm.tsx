import { TbFileInvoice } from 'react-icons/tb';
import { FaCheck, FaRotate } from 'react-icons/fa6';

interface RetroactiveBatchFormProps {
  batchForm: {
    invoice_no: string;
    invoice_date: string;
    invoice_issuer_name: string;
  };
  setBatchForm: React.Dispatch<React.SetStateAction<{
    invoice_no: string;
    invoice_date: string;
    invoice_issuer_name: string;
  }>>;
  onApplyAll: () => void;
  onApplySelected: () => void;
  someSelected: boolean;
  totalVehicles: number;
  selectedCount: number;
  labelCls: string;
  inputCls: string;
}

const RetroactiveBatchForm = ({
  batchForm,
  setBatchForm,
  onApplyAll,
  onApplySelected,
  someSelected,
  totalVehicles,
  selectedCount,
  labelCls,
  inputCls
}: RetroactiveBatchFormProps) => {
  return (
    <section className="rounded-[40px] border border-slate-100 bg-white p-10 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-32 h-32 bg-emerald-50/50 rounded-full blur-3xl opacity-50 -translate-y-1/2 -translate-x-1/2" />
      
      <div className="flex items-center gap-4 mb-8 pb-5 border-b border-slate-50 relative z-10">
        <div className="p-3 bg-emerald-500 text-white rounded-2xl">
          <TbFileInvoice size={24} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900 tracking-tight">จัดการข้อมูลใบกำกับภาษีแบบกลุ่ม</h3>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">Bulk Invoice Assignment</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        <div className="space-y-2">
          <label className={labelCls}>เลขที่ใบกำกับภาษี <span className="text-rose-500 font-black">*</span></label>
          <input
            value={batchForm.invoice_no}
            onChange={(e) => setBatchForm((p) => ({ ...p, invoice_no: e.target.value }))}
            className={inputCls}
            placeholder="เช่น INV-2604001"
          />
        </div>
        <div className="space-y-2">
          <label className={labelCls}>วันที่ใบกำกับ</label>
          <input
            type="date"
            value={batchForm.invoice_date}
            onChange={(e) => setBatchForm((p) => ({ ...p, invoice_date: e.target.value }))}
            className={inputCls}
          />
        </div>
        <div className="space-y-2">
          <label className={labelCls}>ผู้ออกใบกำกับ</label>
          <input
            value={batchForm.invoice_issuer_name}
            onChange={(e) => setBatchForm((p) => ({ ...p, invoice_issuer_name: e.target.value }))}
            className={inputCls}
            placeholder="กรณีไม่ตรงกับเจ้าหนี้"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mt-10 pt-8 border-t border-slate-50 relative z-10">
        <button
          onClick={onApplyAll}
          className="flex items-center gap-3 px-8 py-3.5 rounded-[20px] text-[14px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-700 transition-all active:scale-95"
        >
          <FaRotate className="w-4 h-4" />
          อัปเดตทั้งบิล ({totalVehicles} รายการ)
        </button>
        <button
          onClick={onApplySelected}
          disabled={!someSelected}
          className="flex items-center gap-3 px-8 py-3.5 rounded-[20px] text-[14px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
        >
          <FaCheck className="w-4 h-4" />
          อัปเดตเฉพาะคันที่เลือก ({selectedCount})
        </button>
      </div>
    </section>
  );
};

export default RetroactiveBatchForm;
