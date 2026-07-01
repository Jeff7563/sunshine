import { TbMapPin, TbArrowRight, TbEye, TbDownload, TbFileExport } from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import { formatDateBuddhist as formatDate } from '@/utils/format';
import type { SiteVisitTask } from '@/regionAPI/sl/pageHooks/checker-site-visit/types';

interface TaskCardProps {
  task: SiteVisitTask;
  onStart: (task: SiteVisitTask) => void;
}

export function TaskCard({ task, onStart }: TaskCardProps) {
  const isDone = task.status === 'visit_approved' || task.status === 'visit_rejected';

  return (
    <div
      onClick={() => {
        if (!isDone) onStart(task);
      }}
      className={`group bg-white border border-gray-200 rounded-xl p-4 ${!isDone ? 'cursor-pointer hover:border-primary-300 hover:shadow-md' : 'opacity-80'} transition-all duration-200`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <BodyText as="span" className="text-xs font-medium text-primary-600 bg-primary-50 border border-primary-100 px-2 py-0.5 rounded-md">
            {task.requestNo}
          </BodyText>
          {(() => {
            let label = task.status as string;
            let colorClass = 'bg-gray-50 text-gray-700 border-gray-200';
            let dotClass = 'bg-gray-500';
            
            if (task.status === 'pending_review') {
              label = 'รอตรวจสอบ';
              colorClass = 'bg-amber-50 text-amber-700 border-amber-200';
              dotClass = 'bg-amber-500 animate-pulse';
            } else if (task.status === 'pending_visit') {
              label = 'รอลงพื้นที่';
              colorClass = 'bg-blue-50 text-blue-700 border-blue-200';
              dotClass = 'bg-blue-500';
            } else if (task.status === 'visit_approved') {
              label = 'ลงพื้นที่สำเร็จ (อนุมัติ)';
              colorClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
              dotClass = 'bg-emerald-500';
            } else if (task.status === 'visit_rejected') {
              label = 'ลงพื้นที่สำเร็จ (ไม่ผ่าน)';
              colorClass = 'bg-red-50 text-red-700 border-red-200';
              dotClass = 'bg-red-500';
            }
            
            return (
              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-normal ${colorClass}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
                {label}
              </span>
            );
          })()}
        </div>
        <BodyText as="span" className="text-xs text-gray-400 whitespace-nowrap shrink-0">
          {formatDate(task.assignedDate)}
        </BodyText>
      </div>

      <SectionTitle as="p" className="text-sm text-gray-900 truncate mb-0.5">
        {task.customerName}
      </SectionTitle>
      <BodyText as="p" className="text-xs text-gray-500 truncate mb-2">{task.shopName}</BodyText>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <BodyText as="span" className="flex items-center gap-1 text-xs text-gray-500">
          <TbMapPin size={11} />
          <span className="truncate max-w-[120px]">{task.address}</span>
        </BodyText>
        <BodyText as="span" className="text-xs font-medium text-emerald-600">
          ฿{task.DownPayment.toLocaleString()}
        </BodyText>
        <BodyText as="span" className="text-xs font-medium text-gray-600">
          คะแนน: {task.customerScore !== undefined ? task.customerScore : '-'}
        </BodyText>
      </div>

      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100">
        <BodyText as="span" className="text-xs text-gray-500 truncate">{task.saleType}</BodyText>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); }}
            className="p-1.5 rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 active:scale-95"
            title="ดูใบคำขอ"
          >
            <TbEye size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); }}
            className="p-1.5 rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 active:scale-95"
            title="ดาวน์โหลดใบคำขอ"
          >
            <TbDownload size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); }}
            className="p-1.5 rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 active:scale-95"
            title="Export"
          >
            <TbFileExport size={15} />
          </button>
          {!isDone && (
            <div className="ml-1 flex items-center justify-center p-1 group-hover:text-primary-400 transition-colors">
              <TbArrowRight size={16} className="text-gray-300 group-hover:text-primary-400 transition-colors shrink-0" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
