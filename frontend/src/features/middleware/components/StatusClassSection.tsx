import type { StatusClassMeta } from '../types/httpStatus';
import { getStatusTheme } from '../utils/statusTheme';
import { useStatusLocale } from '../hooks/useStatusLocale';
import { StatusCard } from './StatusCard';
import type { HttpStatusCode } from '../types/httpStatus';

interface StatusClassSectionProps {
  meta: StatusClassMeta;
  statuses: HttpStatusCode[];
}

export function StatusClassSection({ meta, statuses }: StatusClassSectionProps) {
  const { locale } = useStatusLocale();
  const theme = getStatusTheme(meta.class);

  if (statuses.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className={`rounded-2xl border bg-gradient-to-r p-5 ${theme.border} ${theme.gradient} bg-white`}>
        <div className="flex items-center gap-3">
          <div className={`h-3 w-3 rounded-full ${theme.dot} shadow-lg`} />
          <div>
            <h2 className="text-lg font-bold text-ink">
              {meta.class}{' '}
              <span className="font-normal text-neutralTrue-600">
                {locale === 'th' ? meta.labelTh : meta.labelEn}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-neutralTrue-600">
              {locale === 'th' ? meta.summaryTh : meta.summaryEn}
              <span className="ml-2 font-mono text-sub">({meta.range})</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {statuses.map((status) => (
          <StatusCard key={status.code} status={status} />
        ))}
      </div>
    </section>
  );
}
