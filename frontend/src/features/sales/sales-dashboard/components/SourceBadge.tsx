import type { SalesSource } from '../types';

const sourceLabels: Record<SalesSource, string> = {
  'direct-sale': 'ขายสด',
  booking: 'จอง',
  reservation: 'บันทึกการจอง',
  'loan-application': 'จองสินเชื่อ',
  other: 'อื่น ๆ',
};

const sourceClasses: Record<SalesSource, string> = {
  'direct-sale': 'bg-orange-100 text-orange-700 border-orange-200',
  booking: 'bg-blue-100 text-blue-700 border-blue-200',
  reservation: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  'loan-application': 'bg-purple-100 text-purple-700 border-purple-200',
  other: 'bg-gray-100 text-gray-700 border-gray-200',
};

interface SourceBadgeProps {
  source: SalesSource;
}

export const SourceBadge = ({ source }: SourceBadgeProps) => (
  <span className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold tracking-wide whitespace-nowrap ${sourceClasses[source]}`}>
    {sourceLabels[source]}
  </span>
);
