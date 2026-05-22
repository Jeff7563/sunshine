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
    <section className="mt-8 transition-all group/container">
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
          <TbFileInvoice size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800 tracking-tight">จัดการข้อมูลใบกำกับภาษีแบบกลุ่ม</h3>
          <p className="text-sm font-semibold text-gray-500 mt-0.5">Bulk Invoice Assignment</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        <div className="space-y-1.5 group/field text-left">
          <label className={labelCls}>เลขที่ใบกำกับภาษี <span className="text-orange-500 ml-1">*</span></label>
          <input
            value={batchForm.invoice_no}
            onChange={(e) => setBatchForm((p) => ({ ...p, invoice_no: e.target.value }))}
            className={inputCls}
            placeholder="เช่น INV-2604001"
          />
        </div>
        <FormInput
          label="วันที่ใบกำกับ"
          type="date"
          value={batchForm.invoice_date}
          onChange={(e) => setBatchForm((p) => ({ ...p, invoice_date: e.target.value }))}
        />
        <div className="space-y-1.5 text-left">
          <label className={labelCls}>ผู้ออกใบกำกับ</label>
          <input
            value={batchForm.invoice_issuer_name}
            onChange={(e) => setBatchForm((p) => ({ ...p, invoice_issuer_name: e.target.value }))}
            className={inputCls}
            placeholder="กรณีไม่ตรงกับเจ้าหนี้"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mt-6 relative z-10">
        <button
          onClick={onApplyAll}
          className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-orange-500 hover:bg-orange-600 text-white transition-all shadow-sm"
        >
          <FaRotate className="w-4 h-4" />
          อัปเดตทั้งบิล ({totalVehicles} รายการ)
        </button>
        <button
          onClick={onApplySelected}
          disabled={!someSelected}
          className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FaCheck className="w-4 h-4" />
          อัปเดตเฉพาะคันที่เลือก ({selectedCount})
        </button>
      </div>
    </section>
  );
};

export default RetroactiveBatchForm;
