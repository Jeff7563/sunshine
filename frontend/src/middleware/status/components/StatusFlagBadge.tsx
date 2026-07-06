import type { StatusFlag } from '../types/httpStatus';
import { getFlagLabel } from '../utils/statusTheme';
import { useStatusLocale } from '../hooks/useStatusLocale';

const FLAG_STYLES: Record<StatusFlag, string> = {
  webdav: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  deprecated: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
  reserved: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
  'easter-egg': 'bg-amber-500/20 text-amber-200 border-amber-400/40',
};

interface StatusFlagBadgeProps {
  flag: StatusFlag;
}

export function StatusFlagBadge({ flag }: StatusFlagBadgeProps) {
  const { locale } = useStatusLocale();

  return (
    <span
      className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${FLAG_STYLES[flag]}`}
    >
      {getFlagLabel(flag, locale)}
    </span>
  );
}
