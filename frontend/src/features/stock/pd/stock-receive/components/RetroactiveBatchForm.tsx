
import { FaCheck, FaRotate } from 'react-icons/fa6';
import { FormInput } from '@/features/stock/components/FormElements';
import DatePicker from '@/components/forms/DatePicker';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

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
  const finalLabelCls = labelCls || "text-sm font-bold text-gray-700 tracking-tight block cursor-pointer";
  const finalInputCls = inputCls || "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-800 outline-none bg-white transition-all hover:border-primary-500 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-sm";

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div className="space-y-1.5 group/field text-left">
          <BodyText as="label" htmlFor="invoice_no" className={finalLabelCls}>เลขที่ใบกำกับภาษี <BodyText as="span" className="text-primary-500 ml-1">*</BodyText></BodyText>
          <input
            id="invoice_no"
            value={batchForm.invoice_no}
            onChange={(e) => setBatchForm((p) => ({ ...p, invoice_no: e.target.value }))}
            className={finalInputCls}
            placeholder="เช่น INV-2604001"
          />
        </div>
        <div className="space-y-1.5 text-left w-full relative">
          <BodyText as="label" className={finalLabelCls}>วันที่ใบกำกับ</BodyText>
          <DatePicker
            value={batchForm.invoice_date}
            onChange={(val) => setBatchForm((p) => ({ ...p, invoice_date: val }))}
          />
        </div>
        <div className="space-y-1.5 text-left">
          <BodyText as="label" htmlFor="invoice_issuer_name" className={finalLabelCls}>ผู้ออกใบกำกับ</BodyText>
          <input
            id="invoice_issuer_name"
            value={batchForm.invoice_issuer_name}
            onChange={(e) => setBatchForm((p) => ({ ...p, invoice_issuer_name: e.target.value }))}
            className={finalInputCls}
            placeholder="กรณีไม่ตรงกับเจ้าหนี้"
          />
        </div>

        {(onApplyAll || onApplySelected) && (
          <div className="flex gap-2 h-[42px]">
            {onApplySelected && (
              <button
                onClick={onApplySelected}
                disabled={!someSelected}
                title="อัปเดตเฉพาะคันที่เลือก"
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl font-bold text-sm transition-all border ${
                  someSelected
                    ? 'bg-primary-50 text-primary-600 border-primary-200 hover:bg-primary-100'
                    : 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
                }`}
              >
                <FaCheck size={14} /> เฉพาะที่เลือก
              </button>
            )}
            {onApplyAll && (
              <button
                onClick={onApplyAll}
                title="อัปเดตทั้งบิล"
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl font-bold text-sm transition-all bg-gray-900 text-white hover:bg-black border border-gray-800"
              >
                <FaRotate size={14} /> ทั้งบิล
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RetroactiveBatchForm;
