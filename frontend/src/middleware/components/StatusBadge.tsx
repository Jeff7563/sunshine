import type { StatusClass } from '../types/httpStatus';
import { getClassLabel, getStatusTheme } from '../utils/statusTheme';
import { useStatusLocale } from '../hooks/useStatusLocale';

interface StatusBadgeProps {
  statusClass: StatusClass;
  className?: string;
}

export function StatusBadge({ statusClass, className = '' }: StatusBadgeProps) {
  const { locale } = useStatusLocale();
  const theme = getStatusTheme(statusClass);

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest ${theme.badge} ${theme.badgeText} ${className}`}
    >
      {statusClass} · {getClassLabel(statusClass, locale)}
    </span>
  );
}
