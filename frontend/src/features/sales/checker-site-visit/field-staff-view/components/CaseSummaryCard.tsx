import { TbBuildingStore, TbCalendar } from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import { formatDate } from '@/utils/format';
import type { SiteVisitTask } from '../../types';

interface CaseSummaryCardProps {
  task: SiteVisitTask;
}

export function CaseSummaryCard({ task }: CaseSummaryCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-5 py-4 text-white">
        <div className="flex items-center gap-2 mb-1">
          <TbBuildingStore size={16} className="opacity-80" />
          <BodyText
            as="span"
            className="text-xs font-normal uppercase tracking-widest opacity-80 text-white"
          >
            ข้อมูลคำขอ
          </BodyText>
        </div>
        <SectionTitle as="p" className="text-xl text-white">
          {task.requestNo}
        </SectionTitle>
      </div>
      <div className="p-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
        <div>
          <BodyText
            as="p"
            className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5"
          >
            ลูกค้า
          </BodyText>
          <BodyText as="p" className="font-medium text-gray-900">
            {task.customerName}
          </BodyText>
        </div>
        <div>
          <BodyText
            as="p"
            className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5"
          >
            ร้านค้า
          </BodyText>
          <BodyText as="p" className="font-medium text-gray-900">
            {task.shopName}
          </BodyText>
        </div>
        <div className="col-span-2">
          <BodyText
            as="p"
            className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5"
          >
            ที่อยู่
          </BodyText>
          <BodyText as="p" className="text-gray-700 leading-relaxed">
            {task.address}
          </BodyText>
          {task.lat && task.lng && (
            <a
              href={`https://maps.google.com/?q=${task.lat},${task.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary-500 hover:underline mt-0.5 block"
            >
              📍 เปิดใน Google Maps
            </a>
          )}
        </div>
        <div>
          <BodyText
            as="p"
            className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5"
          >
            วงเงิน
          </BodyText>
          <BodyText as="p" className="font-medium text-emerald-600">
            ฿{task.requestAmount.toLocaleString()}
          </BodyText>
        </div>
        <div>
          <BodyText
            as="p"
            className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5"
          >
            วันที่มอบหมาย
          </BodyText>
          <BodyText
            as="p"
            className="text-gray-700 flex items-center gap-1"
          >
            <TbCalendar size={12} />
            {formatDate(task.assignedDate)}
          </BodyText>
        </div>
      </div>
    </div>
  );
}
