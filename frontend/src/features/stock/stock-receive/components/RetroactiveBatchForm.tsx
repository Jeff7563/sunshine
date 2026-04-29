import { TbFileInvoice } from 'react-icons/tb';
import { FaCheck } from 'react-icons/fa6';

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
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-1">
        <TbFileInvoice className="w-4 h-4 text-accent-500" />
        <h3 className="text-sm font-semibold text-gray-700">กรอกข้อมูลใบกำกับภาษี</h3>
      </div>
      <p className="text-xs text-gray-400 mb-4 ml-6">กรอกแล้วกด "อัปเดตทั้งบิล" หรือ "อัปเดตเฉพาะคันที่เลือก" เพื่อเติมในตาราง</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className={labelCls}>
            เลขที่ใบกำกับภาษี <span className="text-red-500">*</span>
          </label>
          <input
            value={batchForm.invoice_no}
            onChange={(e) => setBatchForm((p) => ({ ...p, invoice_no: e.target.value }))}
            className={inputCls}
            placeholder="เช่น INV-2604001"
          />
        </div>
        <div>
          <label className={labelCls}>วันที่ใบกำกับ</label>
          <input
            type="date"
            value={batchForm.invoice_date}
            onChange={(e) => setBatchForm((p) => ({ ...p, invoice_date: e.target.value }))}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>ผู้ออกใบกำกับ</label>
          <input
            value={batchForm.invoice_issuer_name}
            onChange={(e) => setBatchForm((p) => ({ ...p, invoice_issuer_name: e.target.value }))}
            className={inputCls}
            placeholder="กรณีไม่ตรงกับเจ้าหนี้"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-100">
        <button
          onClick={onApplyAll}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-accent-500 hover:bg-accent-600 text-white shadow-md shadow-accent-200 transition-all"
        >
          <FaCheck className="w-3 h-3" />
          อัปเดตทั้งบิล ({totalVehicles} รายการ)
        </button>
        <button
          onClick={onApplySelected}
          disabled={!someSelected}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <FaCheck className="w-3 h-3" />
          อัปเดตเฉพาะคันที่เลือก ({selectedCount})
        </button>
      </div>
    </section>
  );
};

export default RetroactiveBatchForm;
