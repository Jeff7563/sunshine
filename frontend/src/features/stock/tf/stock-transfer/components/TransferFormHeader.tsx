import { FaXmark } from 'react-icons/fa6';
import { DatePicker } from '@/components';
import { LookupField } from '@/features/stock/components';
import type { StockTransferFormData } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface TransferFormHeaderProps {
  formData: StockTransferFormData;
  setFormData: (data: any) => void;
  activeBranches: any[];
  fromWarehouses: any[];
  toWarehouses: any[];
  onOpenFromBranch: () => void;
  onOpenFromWarehouse: () => void;
  onOpenToBranch: () => void;
  onOpenToWarehouse: () => void;
  onCancel: () => void;
  onNext: () => void;
  inputClass: string;
  labelClass: string;
}

const TransferFormHeader = ({
  formData,
  setFormData,
  activeBranches,
  fromWarehouses,
  toWarehouses,
  onOpenFromBranch,
  onOpenFromWarehouse,
  onOpenToBranch,
  onOpenToWarehouse,
  onCancel,
  onNext,
  inputClass,
  labelClass,
}: TransferFormHeaderProps) => {
  return (
    <div className="p-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="space-y-2">
          <BodyText as="label" className={labelClass}>
            เลขที่โอนย้าย <BodyText as="span" className="text-red-500">*</BodyText>
          </BodyText>
          <input
            type="text"
            value={formData.transfer_code}
            onChange={(e) => setFormData((p: any) => ({ ...p, transfer_code: e.target.value }))}
            className={inputClass}
            placeholder="เช่น 01TS-260400001"
          />
        </div>
        <div className="space-y-2">
          <BodyText as="label" className={labelClass}>
            วันที่โอนย้าย <BodyText as="span" className="text-red-500">*</BodyText>
          </BodyText>
          <DatePicker
            value={formData.transfer_date}
            onChange={(val: string) => setFormData((p: any) => ({ ...p, transfer_date: val }))}
          />
        </div>
        <div className="space-y-2">
          <BodyText as="label" className={labelClass}>เลขที่ใบเรียกเก็บ</BodyText>
          <div className="flex">
            <input
              type="text"
              value={formData.recall_no}
              onChange={(e) => setFormData((p: any) => ({ ...p, recall_no: e.target.value }))}
              className={`${inputClass} rounded-r-none border-r-0`}
              placeholder="เช่น RCL-260400001"
            />
            <button
              type="button"
              onClick={() => console.log('TODO: Fetch recall data for:', formData.recall_no)}
              className="px-4 py-2.5 rounded-r-xl border border-gray-200 bg-indigo-500 text-white text-xs font-bold hover:bg-indigo-600 transition-all whitespace-nowrap"
            >
              ดึงข้อมูล
            </button>
          </div>
        </div>
        {/* From */}
        <div className="space-y-2">
          <LookupField
            label="จากสาขา"
            required
            value={activeBranches.find((b) => b.id === formData.from_branch_id)?.branch_name ?? ''}
            placeholder="-- เลือกสาขาต้นทาง --"
            onClick={onOpenFromBranch}
          />
        </div>
        <div className="space-y-2">
          <LookupField
            label="จากคลัง"
            required
            value={fromWarehouses.find((w) => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''}
            placeholder="-- เลือกคลังต้นทาง --"
            onClick={onOpenFromWarehouse}
          />
        </div>
        {/* To */}
        <div className="space-y-2">
          <LookupField
            label="ไปยังสาขา"
            required
            value={activeBranches.find((b) => b.id === formData.to_branch_id)?.branch_name ?? ''}
            placeholder="-- เลือกสาขาปลายทาง --"
            onClick={onOpenToBranch}
          />
        </div>
        <div className="space-y-2">
          <LookupField
            label="ไปยังคลัง"
            required
            value={toWarehouses.find((w) => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''}
            placeholder="-- เลือกคลังปลายทาง --"
            onClick={onOpenToWarehouse}
          />
        </div>

        <div className="space-y-2 lg:col-span-3">
          <BodyText as="label" className={labelClass}>หมายเหตุ</BodyText>
          <textarea
            rows={2}
            value={formData.note}
            onChange={(e) => setFormData((p: any) => ({ ...p, note: e.target.value }))}
            className={`${inputClass} resize-none`}
            placeholder="ระบุรายละเอียดเพิ่มเติม..."
          />
        </div>
      </div>
      <div className="mt-8 flex items-center justify-end gap-3 border-t pt-6">
        <button
          onClick={onCancel}
          className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2"
        >
          <FaXmark className="w-3 h-3" />
          ยกเลิก
        </button>
        <button
          onClick={onNext}
          className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all"
        >
          ถัดไป → เลือกรถที่จะโอน
        </button>
      </div>
    </div>
  );
};

export default TransferFormHeader;
