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
}

const RetroactiveBatchForm = ({
  batchForm,
  setBatchForm,
}: RetroactiveBatchFormProps) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-1.5 group/field text-left">
        <label className="block text-sm font-bold text-gray-700 tracking-tight">เลขที่ใบกำกับภาษี <span className="text-orange-500 ml-1">*</span></label>
        <input
          value={batchForm.invoice_no}
          onChange={(e) => setBatchForm((p) => ({ ...p, invoice_no: e.target.value }))}
          className="w-full rounded-xl border border-gray-100 bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all shadow-sm"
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
        <label className="block text-sm font-bold text-gray-700 tracking-tight">ผู้ออกใบกำกับ</label>
        <input
          value={batchForm.invoice_issuer_name}
          onChange={(e) => setBatchForm((p) => ({ ...p, invoice_issuer_name: e.target.value }))}
          className="w-full rounded-xl border border-gray-100 bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all shadow-sm"
          placeholder="กรณีไม่ตรงกับเจ้าหนี้"
        />
      </div>
    </div>
  );
};

export default RetroactiveBatchForm;
