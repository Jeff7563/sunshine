import { TbFolder, TbChecklist, TbSearch } from 'react-icons/tb';
import type { RecallFormData } from '@/regionAPI/st/st_stock_recall/types';
import type { BranchItem } from '@/regionAPI/st/st_stock_shared/types';
import { BodyText } from '@/components/data-display/Typography';
import { StatusBadge } from '@/components';

interface RecallFormHeaderProps {
  form: RecallFormData;
  setForm: React.Dispatch<React.SetStateAction<RecallFormData>>;
  branches: BranchItem[];
  selectedIdsSize: number;
  onOpenBranchModal: () => void;
  onOpenStaffModal: () => void;
  isReadOnly?: boolean;
  disableLookups?: boolean;
}

const RecallFormHeader = ({
  form, setForm, branches, selectedIdsSize,
  onOpenBranchModal, onOpenStaffModal,
  isReadOnly = false,
  disableLookups = false,
}: RecallFormHeaderProps) => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

      {/* Main Content Section (8 cols) */}
      <div className="xl:col-span-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          {/* Recall No */}
          <div className="group/field">
            <BodyText as="span" className="text-xs font-semibold text-zinc-500 mb-1 tracking-wider block">
              เลขที่เรียกกลับ <BodyText as="span" className="text-primary-500">*</BodyText>
            </BodyText>
            <div className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50 text-sm font-semibold text-zinc-950 flex items-center gap-2.5 shadow-sm">
              <BodyText as="span" className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-pulse" />
              {form.recall_no || 'AUTO GENERATED'}
            </div>
          </div>

          {/* Recall Date */}
          <div className="group/field">
            <BodyText as="label" htmlFor="recall_date" className="text-xs font-semibold text-zinc-500 mb-1 tracking-wider block">วันที่เรียกเก็บ</BodyText>
            <input
              id="recall_date"
              type="date"
              value={form.recall_date}
              onChange={e => setForm(p => ({ ...p, recall_date: e.target.value }))}
              disabled={isReadOnly}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm font-normal text-zinc-950 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 outline-none transition-all shadow-sm disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed"
            />
          </div>

          {/* From Branch */}
          <div className="md:col-span-2 group/field">
            <BodyText as="span" className="text-xs font-semibold text-zinc-500 mb-1 tracking-wider block">สาขาที่โอนออก</BodyText>
            <div className="flex group/lookup">
              <input
                readOnly
                value={(() => {
                  const b = branches.find((x: BranchItem) => String(x.branch_id) === form.from_branch_id);
                  return b ? `${b.branch_code} - ${b.branch_name}` : '';
                })()}
                placeholder="คลิกเลือกสาขาที่ต้องการเรียกเก็บรถ..."
                className={`w-full px-3 py-2 rounded-l-lg border border-zinc-200 text-sm font-normal text-zinc-950 outline-none bg-white caret-transparent shadow-sm transition-all border-r-0 ${isReadOnly ? 'cursor-not-allowed bg-zinc-50 text-zinc-400' : 'cursor-pointer'}`}
                onClick={() => !isReadOnly && onOpenBranchModal()}
              />
              <button 
                type="button"
                disabled={isReadOnly || disableLookups}
                onClick={onOpenBranchModal} 
                className="px-3.5 bg-primary-500 text-primary-text flex items-center justify-center hover:bg-primary-600 transition-all rounded-r-lg border border-primary-500 shadow-sm shrink-0 disabled:bg-zinc-300 disabled:border-zinc-300"
              >
                <TbFolder size={16} />
              </button>
            </div>
          </div>

          {/* Remark */}
          <div className="md:col-span-2 group/field">
            <div className="flex items-center gap-1.5 mb-1">
              <TbChecklist className="text-primary-500" size={16} />
              <BodyText as="label" htmlFor="remark" className="text-xs font-semibold text-zinc-500 tracking-wider block">หมายเหตุเพิ่มเติม</BodyText>
            </div>
            <textarea
              id="remark"
              value={form.remark}
              onChange={e => setForm(p => ({ ...p, remark: e.target.value }))}
              disabled={isReadOnly}
              rows={4}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm font-normal text-zinc-950 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 outline-none transition-all resize-none shadow-sm disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed"
              placeholder="ระบุเหตุผลในการเรียกเก็บ หรือรายละเอียดอื่นๆ..."
            />
          </div>
        </div>
      </div>

      {/* Sidebar Section (4 cols) */}
      <div className="xl:col-span-4 space-y-4 border-t xl:border-t-0 xl:border-l border-zinc-100 pt-4 xl:pt-0 xl:pl-8">
        <div className="space-y-4">
          <div className="group/field">
            <BodyText as="span" className="text-xs font-semibold text-zinc-500 mb-1 tracking-wider block">พนักงานผู้ทำรายการ</BodyText>
            <div className="flex group/lookup">
              <input
                readOnly
                value={form.created_by}
                placeholder="เลือกพนักงาน..."
                className={`w-full px-3 py-2 rounded-l-lg border border-zinc-200 text-sm font-normal text-zinc-950 outline-none bg-white caret-transparent shadow-sm transition-all border-r-0 ${isReadOnly ? 'cursor-not-allowed bg-zinc-50 text-zinc-400' : 'cursor-pointer'}`}
                onClick={() => !isReadOnly && onOpenStaffModal()}
              />
              <button 
                type="button"
                disabled={isReadOnly || disableLookups}
                onClick={onOpenStaffModal} 
                className="px-3.5 bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-all rounded-r-lg border border-blue-600 shadow-sm shrink-0 disabled:bg-zinc-300 disabled:border-zinc-300"
              >
                <TbSearch size={16} />
              </button>
            </div>
          </div>

          <div className="pt-2">
            <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-200/60 shadow-inner">
              <BodyText as="p" className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-3 leading-none">สรุปรายการ</BodyText>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <BodyText as="span" className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">สถานะเอกสาร</BodyText>
                  <StatusBadge status={form.status === 'cancelled' ? 'cancelled' : 'completed'} label={form.status === 'cancelled' ? 'ยกเลิกแล้ว' : 'แบบร่าง'} />
                </div>
                <div className="flex justify-between items-center">
                  <BodyText as="span" className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">จำนวนรถที่เลือก</BodyText>
                  <BodyText as="span" className="text-sm font-bold text-zinc-950 tabular-nums">{selectedIdsSize} คัน</BodyText>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecallFormHeader;
