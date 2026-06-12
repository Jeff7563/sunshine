import type { SalesDashboardCase } from '@/features/sales/sales-dashboard/types';

const labels = {
  opened: 'เปิดขายแล้ว',
  notOpened: 'ยังไม่เปิดขาย',
};

const classes = {
  opened: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  notOpened: 'bg-gray-100 text-gray-700 border-gray-200',
};

interface OpenForSaleBadgeProps {
  openForSale: SalesDashboardCase['openForSale'];
}

export const OpenForSaleBadge = ({ openForSale }: OpenForSaleBadgeProps) => {
  const state = openForSale ? 'opened' : 'notOpened';

  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold tracking-wide whitespace-nowrap ${classes[state]}`}>
      {labels[state]}
    </span>
  );
};
