import { 
  TbCalendar, TbMapPin, TbBuildingStore, TbCircleCheck, 
  TbCircleX, TbArrowRight, TbEye, TbDownload 
} from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import { formatDate } from '@/utils/format';
import type { SiteVisitTask, CaseStatus } from '../../types';
import {  CARD_STATUS_STYLE } from '../../constants/statusConfigs';
import { StatusBadge } from '../../components/StatusBadge';
import { RiskBadge } from '../../components/RiskBadge';

interface TaskCardProps {
  task: SiteVisitTask;
  onStart: (task: SiteVisitTask) => void;
}

export function TaskCard({ task, onStart }: TaskCardProps) {
  const isDone = task.status === 'visit_approved' || task.status === 'visit_rejected';

  return (
    <div className={`bg-white rounded-2xl border-2 border-l-4 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden ${CARD_STATUS_STYLE[task.status as CaseStatus]}`}>
      <div className="p-4 sm:p-5">
        {/* Top Row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <BodyText as="span" className="text-xs font-medium text-primary-600 bg-primary-50 border border-primary-100 px-2 py-0.5 rounded-md">
              {task.requestNo}
            </BodyText>
            <RiskBadge riskLevel={task.riskLevel} />
            <StatusBadge status={task.status} />
          </div>
          <BodyText as="span" className="flex-shrink-0 flex items-center gap-1 text-xs text-gray-400">
            <TbCalendar size={12} />
            {formatDate(task.assignedDate)}
          </BodyText>
        </div>

        {/* Customer Info */}
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600">
            <TbBuildingStore size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <SectionTitle as="p" className="text-base text-gray-900 truncate">
              {task.customerName}
            </SectionTitle>
            <BodyText as="p" className="text-xs text-gray-500 truncate">{task.shopName}</BodyText>
          </div>
        </div>

        {/* Address */}
        <div className="mt-3 flex items-start gap-2 text-xs text-gray-500">
          <TbMapPin size={14} className="flex-shrink-0 mt-0.5 text-gray-400" />
          <BodyText as="p" className="text-xs text-gray-500 leading-relaxed line-clamp-2">{task.address}</BodyText>
        </div>

        {/* Coords */}
        {task.lat && task.lng && (
          <a
            href={`https://maps.google.com/?q=${task.lat},${task.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="mt-1 inline-flex items-center gap-1 text-[11px] text-primary-500 hover:underline"
          >
            📍 {task.lat.toFixed(4)}, {task.lng.toFixed(4)} — เปิดใน Maps
          </a>
        )}

        {/* Amount */}
        <div className="mt-3 flex items-center gap-3">
          <BodyText as="span" className="font-medium text-sm text-emerald-600">
            ฿{task.DownPayment.toLocaleString()}
          </BodyText>
          <BodyText as="span" className="text-xs text-gray-300">|</BodyText>
          <BodyText as="span" className="text-xs text-gray-500">{task.productType}</BodyText>
        </div>

        {/* Action Button */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-normal text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
              >
                <TbEye size={16} />
                ดูใบคำขอ
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-normal text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
              >
                <TbDownload size={16} />
                ดาวน์โหลด
              </button>
            </div>

            {isDone ? (
              <div className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-normal ${task.status === 'visit_approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                {task.status === 'visit_approved' ? <TbCircleCheck size={16} /> : <TbCircleX size={16} />}
                {task.status === 'visit_approved' ? 'ลงพื้นที่สำเร็จ – อนุมัติ' : 'ลงพื้นที่สำเร็จ – ไม่ผ่าน'}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onStart(task)}
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary-500 text-sm font-normal text-white shadow-md shadow-primary-200/60 hover:bg-primary-600 active:scale-[0.98] transition-all"
              >
                <TbMapPin size={16} />
                เริ่มบันทึกผลการลงพื้นที่
                <TbArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
