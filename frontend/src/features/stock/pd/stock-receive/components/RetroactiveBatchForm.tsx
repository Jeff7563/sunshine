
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
  onApplyAll?: () => void;
  onApplySelected?: () => void;
  someSelected?: boolean;
  totalVehicles?: number;
  selectedCount?: number;
  labelCls?: string;
  inputCls?: string;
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
  inputCls,
}: RetroactiveBatchFormProps) => {
  const finalLabelCls = labelCls || "block text-sm font-bold text-gray-700 tracking-tight";
  const finalInputCls = inputCls || "w-full rounded-xl border border-gray-100 bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all shadow-sm";

  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-1.5 group/field text-left">
        <label htmlFor="invoice_no" className={finalLabelCls}>เลขที่ใบกำกับภาษี <span className="text-orange-500 ml-1">*</span></label>
        <input
          id="invoice_no"
          value={batchForm.invoice_no}
          onChange={(e) => setBatchForm((p) => ({ ...p, invoice_no: e.target.value }))}
          className={finalInputCls}
          placeholder="เช่น INV-2604001"
        />
      </div>
      <FormInput
        label="วันที่ใบกำกับ"
        type="date"
        value={batchForm.invoice_date}
        onChange={(e: any) => setBatchForm((p) => ({ ...p, invoice_date: e.target.value }))}
        className={finalInputCls}
      />
      <div className="space-y-1.5 text-left">
        <label htmlFor="invoice_issuer_name" className={finalLabelCls}>ผู้ออกใบกำกับ</label>
        <input
          id="invoice_issuer_name"
          value={batchForm.invoice_issuer_name}
          onChange={(e) => setBatchForm((p) => ({ ...p, invoice_issuer_name: e.target.value }))}
          className={finalInputCls}
          placeholder="กรณีไม่ตรงกับเจ้าหนี้"
        />
      </div>
      
      {(onApplyAll || onApplySelected) && (
        <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-gray-100">
          {onApplySelected && (
            <button
              onClick={onApplySelected}
              disabled={!someSelected}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-[13px] transition-all border ${
                someSelected
                  ? 'bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100'
                  : 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
              }`}
            >
              <FaCheck size={14} /> อัปเดตเฉพาะคันที่เลือก ({selectedCount || 0})
            </button>
          )}
          {onApplyAll && (
            <button
              onClick={onApplyAll}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-[13px] transition-all bg-gray-900 text-white hover:bg-black border border-gray-800"
            >
              <FaRotate size={14} /> อัปเดตทั้งบิล ({totalVehicles || 0} คัน)
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default RetroactiveBatchForm;
