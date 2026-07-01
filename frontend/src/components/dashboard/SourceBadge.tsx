import type { SalesSource } from '@/regionAPI/sl/pageHooks/sales-dashboard/types';

const sourceClasses: Record<string, string> = {
  'บันทึกการขาย': 'bg-primary-100 text-primary-700 border-primary-200',
  'สอบถามข้อมูล': 'bg-blue-100 text-blue-700 border-blue-200',
  'รายงาน': 'bg-cyan-100 text-cyan-700 border-cyan-200',
  'รายการความเคลื่อนไหว': 'bg-purple-100 text-purple-700 border-purple-200',
  'ประวัติการขายทั้งหมด': 'bg-primary-100 text-primary-700 border-primary-200',
  'เครื่องมืออื่น ๆ': 'bg-gray-100 text-gray-700 border-gray-200',
};

interface SourceBadgeProps {
  source: SalesSource;
}

export const SourceBadge = ({ source }: SourceBadgeProps) => {
  const className = sourceClasses[source] || 'bg-gray-100 text-gray-700 border-gray-200';
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold tracking-wide whitespace-nowrap ${className}`}>
      {source}
    </span>
  );
};
