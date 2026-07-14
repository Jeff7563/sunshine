import { TbChecklist } from 'react-icons/tb';
import { LookupField } from '@/components';
import type { RecallFormData } from '@/regionAPI/st/st_stock_recall/types';
import type { BranchItem } from '@/regionAPI/st/st_stock_shared/types';
import { BodyText } from '@/components/data-display/Typography';
import { StatusBadge } from '@/components';
import {
  recallDocumentStatusLabel,
  recallStatusBadgeType,
} from '@/regionAPI/st/st_stock_recall/utils/recallHistoryUtils';
import { useCanEditDate } from '@/regionAPI/auth/useCanEditDate';

interface RecallFormHeaderProps {
  form: RecallFormData;
  setForm: React.Dispatch<React.SetStateAction<RecallFormData>>;
  branches: BranchItem[];
  selectedIdsSize: number;
  onOpenBranchModal: () => void;
  isReadOnly?: boolean;
  isNew?: boolean;
}

const RecallFormHeader = ({
  form, setForm, branches, selectedIdsSize,
  onOpenBranchModal,
  isReadOnly = false,
  isNew = false,
}: RecallFormHeaderProps) => {
  const canEditDate = useCanEditDate();
  const statusBadgeType = isNew ? 'draft' : recallStatusBadgeType(form.status);
  const statusLabel = recallDocumentStatusLabel(form.status, { isNew });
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
              disabled={isReadOnly || !canEditDate}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm font-normal text-zinc-950 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 outline-none transition-all shadow-sm disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed"
            />
          </div>

          {/* From Branch */}
          <div className="md:col-span-2 group/field">
            <LookupField
              label="สาขาที่เรียกเก็บ"
              value={(() => {
                const b = branches.find((x: BranchItem) => String(x.id) === form.from_branch_id);
                return b ? `${b.og_branch_code} - ${b.og_branch_name}` : '';
              })()}
              placeholder="คลิกเลือกสาขาที่ต้องการเรียกเก็บรถ..."
              onClick={onOpenBranchModal}
              disabled={isReadOnly}
              compact
            />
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
              placeholder="ระบุเหตุผลในการเรียกเก็บ รายการที่ไม่ใช่รถ (ตู้ เตียง คอม ฯลฯ) หรือรายละเอียดอื่นๆ..."
            />
          </div>
        </div>
      </div>

      {/* Sidebar Section (4 cols) */}
      <div className="xl:col-span-4 space-y-4 border-t xl:border-t-0 xl:border-l border-zinc-100 pt-4 xl:pt-0 xl:pl-8">
        <div className="space-y-4">
          <div className="group/field">
            <BodyText as="span" className="text-xs font-semibold text-zinc-500 mb-1 tracking-wider block">พนักงานผู้ทำรายการ</BodyText>
            <div className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50 text-sm font-semibold text-zinc-950 shadow-sm">
              {form.created_by || '-'}
            </div>
            <BodyText as="p" className="text-[11px] text-zinc-400 mt-1">ดึงจากบัญชีที่ login อัตโนมัติ</BodyText>
          </div>

          <div className="pt-2">
            <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-200/60 shadow-inner">
              <BodyText as="p" className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-3 leading-none">สรุปรายการ</BodyText>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <BodyText as="span" className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">สถานะเอกสาร</BodyText>
                  <StatusBadge status={statusBadgeType} label={statusLabel} />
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
