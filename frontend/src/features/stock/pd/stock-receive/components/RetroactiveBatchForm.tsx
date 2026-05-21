import { TbFileInvoice } from 'react-icons/tb';
import { FaCheck, FaRotate } from 'react-icons/fa6';
import { FormInput } from '@/features/stock/components/FormElements';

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
    <section className="rounded-[2.5rem] border border-gray-100 bg-white overflow-hidden shadow-sm">
      <div className="bg-gray-950 px-10 py-6 border-b-2 border-orange-500 flex items-center gap-4 relative z-10">
        <div className="p-2 bg-gray-900 border border-gray-800 text-orange-500 rounded-xl shadow-inner">
          <TbFileInvoice size={24} />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-white tracking-tight uppercase">จัดการข้อมูลใบกำกับภาษีแบบกลุ่ม</h3>
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest mt-0.5">Bulk Invoice Assignment</p>
        </div>
      </div>

      <div className="p-10 grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        <div className="space-y-2 group/field">
          <label className={labelCls}>เลขที่ใบกำกับภาษี <span className="text-orange-500 font-black">*</span></label>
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

      <div className="flex flex-wrap gap-4 px-10 pb-10 relative z-10">
        <button
          onClick={onApplyAll}
          className="flex items-center gap-3 px-10 py-3.5 rounded-2xl text-base font-semibold bg-orange-500 hover:bg-orange-600 text-white border border-orange-400 transition-all  shadow-lg shadow-orange-200/50"
        >
          <FaRotate className="w-4 h-4" />
          อัปเดตทั้งบิล ({totalVehicles} รายการ)
        </button>
        <button
          onClick={onApplySelected}
          disabled={!someSelected}
          className="flex items-center gap-3 px-10 py-3.5 rounded-2xl text-base font-semibold bg-gray-50 hover:bg-gray-100 text-gray-500 border border-gray-200 transition-all disabled:opacity-40 disabled:cursor-not-allowed "
        >
          <FaCheck className="w-4 h-4" />
          อัปเดตเฉพาะคันที่เลือก ({selectedCount})
        </button>
      </div>
    </section>
  );
};

export default RetroactiveBatchForm;
