import { TbArrowBackUp, TbFolder, TbChecklist, TbSearch, TbUserCircle } from 'react-icons/tb';
import type { RecallFormData } from '../types';
import type { BranchItem } from '../../../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface RecallFormHeaderProps {
  form: RecallFormData;
  setForm: React.Dispatch<React.SetStateAction<RecallFormData>>;
  branches: BranchItem[];
  selectedIdsSize: number;
  onOpenBranchModal: () => void;
  onOpenStaffModal: () => void;
  isReadOnly?: boolean;
}

const RecallFormHeader = ({
  form, setForm, branches, selectedIdsSize,
  onOpenBranchModal, onOpenStaffModal,
  isReadOnly = false,
}: RecallFormHeaderProps) => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start max-w-[1800px] mx-auto">

      {/* Main Content Section (8 cols) */}
      <div className="xl:col-span-8 space-y-8">
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/20 p-10 relative overflow-hidden group/form transition-all">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-50/50 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover/form:opacity-60 transition-opacity" />

          <div className="flex items-center gap-5 mb-10 border-b border-gray-50 pb-8 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-primary-50 text-primary-500 flex items-center justify-center border border-primary-100 shadow-sm transition-transform group-hover/form:scale-110">
              <TbArrowBackUp size={36} />
            </div>
            <div>
              <SectionTitle as="h2" className="text-2xl font-semibold text-gray-950 tracking-tight">ข้อมูลใบเรียกเก็บรถ</SectionTitle>
              <BodyText as="p" className="text-sm font-semibold text-slate-400 mt-1 uppercase tracking-widest">General Information</BodyText>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 relative z-10">
            {/* Recall No */}
            <div className="space-y-3 group/field">
              <BodyText as="span" className="text-base font-semibold text-slate-500 uppercase ml-1 tracking-tight block">
                เลขที่เรียกกลับ <BodyText as="span" className="text-primary-500">*</BodyText>
              </BodyText>
              <div className="w-full px-6 py-4 rounded-[1.5rem] border border-slate-100 bg-slate-50/50 text-lg font-semibold text-slate-900 flex items-center gap-3 transition-all group-hover/field:border-primary-200">
                <BodyText as="span" className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" />
                {form.recall_no || 'AUTO GENERATED'}
              </div>
            </div>

            {/* Recall Date */}
            <div className="space-y-3 group/field">
              <BodyText as="label" htmlFor="recall_date" className="text-base font-semibold text-slate-500 uppercase ml-1 tracking-tight">วันที่เรียกเก็บ</BodyText>
              <input
                id="recall_date"
                type="date"
                value={form.recall_date}
                onChange={e => setForm(p => ({ ...p, recall_date: e.target.value }))}
                disabled={isReadOnly}
                className="w-full px-6 py-4 rounded-[1.5rem] border border-gray-100 bg-white text-base font-semibold text-gray-900 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 outline-none transition-all group-hover/field:border-primary-100 shadow-sm disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed"
              />
            </div>

            {/* From Branch */}
            <div className="md:col-span-2 space-y-3 group/field">
              <BodyText as="span" className="text-base font-semibold text-slate-500 uppercase ml-1 tracking-tight block">สาขาที่รถอยู่ (ต้นทาง)</BodyText>
              <div className="flex group/lookup">
                <input
                  readOnly
                  value={(() => {
                    const b = branches.find((x: BranchItem) => String(x.branch_id) === form.from_branch_id);
                    return b ? `${b.branch_code} - ${b.branch_name}` : '';
                  })()}
                  placeholder="คลิกเลือกสาขาที่ต้องการเรียกเก็บรถ..."
                  className={`w-full px-6 py-4 rounded-l-[1.5rem] border border-gray-100 text-base font-semibold text-gray-900 outline-none bg-white caret-transparent group-hover/field:border-primary-200 shadow-sm transition-all border-r-0 ${isReadOnly ? 'cursor-not-allowed bg-gray-50 text-gray-400' : 'cursor-pointer'}`}
                  onClick={() => !isReadOnly && onOpenBranchModal()}
                />
                <button 
                  disabled={isReadOnly}
                  onClick={onOpenBranchModal} 
                  className="px-8 bg-primary-500 text-white flex items-center justify-center hover:bg-primary-600 transition-all rounded-r-[1.5rem] border border-primary-500 shadow-lg shadow-primary-200/20 shrink-0 disabled:bg-gray-300 disabled:border-gray-300 disabled:shadow-none"
                >
                  <TbFolder size={22} className="group-hover/lookup:scale-110 transition-transform" />
                </button>
              </div>
            </div>

            {/* Remark */}
            <div className="md:col-span-2 space-y-3 group/field">
              <div className="flex items-center gap-2 ml-1">
                <TbChecklist className="text-primary-500" size={18} />
                <BodyText as="label" htmlFor="remark" className="text-base font-semibold text-slate-500 uppercase tracking-tight">หมายเหตุเพิ่มเติม</BodyText>
              </div>
              <textarea
                id="remark"
                value={form.remark}
                onChange={e => setForm(p => ({ ...p, remark: e.target.value }))}
                disabled={isReadOnly}
                rows={4}
                className="w-full px-8 py-6 rounded-[2rem] border border-slate-100 bg-slate-50/20 text-base font-semibold text-slate-800 focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/5 outline-none transition-all resize-none group-hover/field:border-slate-200 shadow-sm disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed"
                placeholder="ระบุเหตุผลในการเรียกเก็บ หรือรายละเอียดอื่นๆ..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Section (4 cols) */}
      <div className="xl:col-span-4 space-y-6">
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/10 p-8 relative overflow-hidden group/sidebar">
          <div className="flex items-center gap-3 mb-8 border-b border-gray-50 pb-6 relative z-10">
            <div className="p-3 bg-blue-50 text-blue-500 rounded-2xl border border-blue-100 shadow-sm transition-transform group-hover/sidebar:rotate-6">
              <TbUserCircle size={24} />
            </div>
            <SectionTitle as="h5" className="text-xl font-semibold text-gray-800 tracking-tight">บุคลากรผู้รับผิดชอบ</SectionTitle>
          </div>

          <div className="space-y-6 relative z-10">
            <div className="space-y-3 group/field">
              <BodyText as="span" className="text-sm font-semibold text-slate-400 uppercase ml-1 tracking-widest block">พนักงานผู้ทำรายการ</BodyText>
              <div className="flex group/lookup">
                <input
                  readOnly
                  value={form.created_by}
                  placeholder="เลือกพนักงาน..."
                  className={`w-full px-5 py-4 rounded-l-2xl border border-gray-100 text-base font-semibold text-gray-900 outline-none bg-white caret-transparent group-hover/field:border-blue-200 shadow-sm transition-all border-r-0 ${isReadOnly ? 'cursor-not-allowed bg-gray-50 text-gray-400' : 'cursor-pointer'}`}
                  onClick={() => !isReadOnly && onOpenStaffModal()}
                />
                <button 
                  disabled={isReadOnly}
                  onClick={onOpenStaffModal} 
                  className="px-5 bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-all rounded-r-2xl border border-blue-600 shadow-lg shadow-blue-200/20 shrink-0 disabled:bg-gray-300 disabled:border-gray-300 disabled:shadow-none"
                >
                  <TbSearch size={20} className="group-hover/lookup:scale-110 transition-transform" />
                </button>
              </div>
            </div>

            <div className="pt-4 space-y-4">
              <div className="bg-gray-50/50 rounded-2xl p-6 border border-dashed border-gray-200">
                <BodyText as="p" className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-4 leading-none">สรุปรายการ</BodyText>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <BodyText as="span" className="text-sm font-semibold text-gray-500">สถานะเอกสาร</BodyText>
                    <BodyText as="span" className={`px-3 py-1 rounded-lg text-xs font-bold border uppercase tracking-widest ${form.status === 'cancelled' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-primary-50 text-primary-600 border-primary-100'}`}>
                      {form.status === 'cancelled' ? 'Cancelled' : 'Draft'}
                    </BodyText>
                  </div>
                  <div className="flex justify-between items-center">
                    <BodyText as="span" className="text-sm font-semibold text-gray-500">จำนวนรถที่เลือก</BodyText>
                    <BodyText as="span" className="text-base font-semibold text-gray-950 tabular-nums">{selectedIdsSize} คัน</BodyText>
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

export default RecallFormHeader;
