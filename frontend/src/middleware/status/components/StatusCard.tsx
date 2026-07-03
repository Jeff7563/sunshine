import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { HttpStatusCode } from '../types/httpStatus';
import { getStatusDescription } from '../data/httpStatusCodes';
import { getStatusTheme, TEAPOT_ACCENT } from '../utils/statusTheme';
import { useStatusLocale } from '../hooks/useStatusLocale';
import { StatusFlagBadge } from './StatusFlagBadge';
import { mwUI } from '../ui';

interface StatusCardProps {
  status: HttpStatusCode;
}

export function StatusCard({ status }: StatusCardProps) {
  const { locale } = useStatusLocale();
  const theme = getStatusTheme(status.class);
  const isTeapot = status.code === 418;
  const description = getStatusDescription(status, locale);

  return (
    <Link
      to={`/middleware/http-status/${status.code}`}
      className={`group flex flex-col ${mwUI.card.base} p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
        isTeapot
          ? `${TEAPOT_ACCENT.cardBorder} ${TEAPOT_ACCENT.cardHover}`
          : `${theme.border} ${theme.cardHover}`
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <span
          className={`font-mono text-4xl font-bold tracking-tight ${
            isTeapot ? 'text-amber-600' : theme.statusLine
          }`}
        >
          {status.code}
        </span>
        <ArrowRight className="h-5 w-5 shrink-0 text-sub transition-transform group-hover:translate-x-0.5 group-hover:text-primary-600" />
      </div>

      <h3 className="mb-2 text-base font-semibold text-ink">{status.name}</h3>

      {status.flags && status.flags.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {status.flags.map((flag) => (
            <StatusFlagBadge key={flag} flag={flag} />
          ))}
        </div>
      )}

      <p className="line-clamp-2 text-sm leading-relaxed text-neutralTrue-600">{description}</p>
    </Link>
  );
}
