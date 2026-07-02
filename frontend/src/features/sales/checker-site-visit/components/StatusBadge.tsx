import { STATUS_CONFIG, type FilterStatus } from '@/regionAPI/sl/pageHooks/checker-site-visit/constants/statusConfigs';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const cfg = STATUS_CONFIG[status as FilterStatus] ?? STATUS_CONFIG.all;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-normal px-2 py-0.5 rounded-full border ${cfg.color}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};
