import { TbMapPin, TbArrowRight, TbEye, TbFileExport } from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import { formatDate } from '@/utils/core/format';
import type { SiteVisitTask } from '@/regionAPI/sl/sl_checker_site_visit/types';
import { StatusBadge } from '../../components';

interface TaskCardProps {
  task: SiteVisitTask;
  onStart: (task: SiteVisitTask) => void;
  onView?: (task: SiteVisitTask) => void;
  onExport?: (task: SiteVisitTask) => void;
}

export function TaskCard({ task, onStart, onView, onExport }: TaskCardProps) {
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
          <StatusBadge status={task.status} />
        </div>
        <BodyText as="span" className="text-xs text-gray-400 whitespace-nowrap shrink-0">
          {formatDate(task.assignedDate)}
        </BodyText>
      </div>

      <SectionTitle
        as="p"
        className={`text-sm text-gray-900 truncate ${task.shopName ? 'mb-0.5' : 'mb-2'}`}
      >
        {task.customerName}
      </SectionTitle>
      {task.shopName ? (
        <BodyText as="p" className="text-xs text-gray-500 truncate mb-2">{task.shopName}</BodyText>
      ) : null}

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
            onClick={(e) => {
              e.stopPropagation();
              onView?.(task);
            }}
            className="p-1.5 rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 active:scale-95"
            title="ดูใบคำขอ"
          >
            <TbEye size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onExport?.(task);
            }}
            className="p-1.5 rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 active:scale-95"
            title="Export"
          >
            <TbFileExport size={15} />
          </button>
          {!isDone && (
            <div className="ml-1 flex items-center gap-1 text-xs font-normal text-primary-600">
              ลงพื้นที่
              <TbArrowRight size={16} className="text-gray-300 group-hover:text-primary-400 transition-colors shrink-0" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
