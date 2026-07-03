import { TbBan } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';

interface VoidInformationBannerProps {
  reason?: string;
  cancelledBy?: string;
  recordDate?: string;
}

const formatCancelDate = (dateStr?: string) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('th-TH', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export const VoidInformationBanner: React.FC<VoidInformationBannerProps> = ({
  reason,
  cancelledBy,
  recordDate,
}) => (
  <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3.5">
    <div className="flex items-start gap-3 flex-1 min-w-0">
      <div className="shrink-0 w-10 h-10 rounded-xl bg-white border border-rose-200 flex items-center justify-center text-rose-500 shadow-sm">
        <TbBan size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-0.5">
          <BodyText as="span" className="text-sm font-bold text-rose-900">
            เอกสารฉบับนี้ถูกยกเลิกแล้ว
          </BodyText>
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold text-rose-600 bg-white border border-rose-200">
            ยกเลิก
          </span>
        </div>
        <BodyText as="p" className="text-xs text-rose-700/90 leading-relaxed">
          เหตุผล:{' '}
          <BodyText as="span" className="font-medium text-rose-900">
            {reason || 'ไม่ได้ระบุเหตุผลการยกเลิก'}
          </BodyText>
        </BodyText>
      </div>
    </div>

    {(cancelledBy || recordDate) && (
      <div className="shrink-0 sm:text-right sm:pl-4 sm:border-l sm:border-rose-200/80 flex sm:flex-col gap-1 sm:gap-0.5 text-xs">
        {cancelledBy && (
          <BodyText as="p" className="text-rose-600/80">
            ยกเลิกโดย{' '}
            <BodyText as="span" className="font-semibold text-rose-900">{cancelledBy}</BodyText>
          </BodyText>
        )}
        {recordDate && (
          <BodyText as="p" className="text-rose-600/70 tabular-nums">
            {formatCancelDate(recordDate)}
          </BodyText>
        )}
      </div>
    )}
  </div>
);
