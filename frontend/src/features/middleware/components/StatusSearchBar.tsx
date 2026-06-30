import { Search, X } from 'lucide-react';
import type { StatusClass } from '../types/httpStatus';
import { useStatusLocale } from '../hooks/useStatusLocale';
import { getClassLabel } from '../utils/statusTheme';
import { cx, mwUI } from '../ui';

interface StatusSearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  activeClass: StatusClass | 'all';
  onClassChange: (statusClass: StatusClass | 'all') => void;
  resultCount: number;
}

const CLASS_FILTERS: (StatusClass | 'all')[] = ['all', '1xx', '2xx', '3xx', '4xx', '5xx'];

export function StatusSearchBar({
  query,
  onQueryChange,
  activeClass,
  onClassChange,
  resultCount,
}: StatusSearchBarProps) {
  const { locale } = useStatusLocale();

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-sub" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={
            locale === 'th'
              ? 'ค้นหารหัส, ชื่อ หรือคำอธิบาย... (เช่น 404, Not Found)'
              : 'Search code, name or description... (e.g. 404, Not Found)'
          }
          className={mwUI.input.search}
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-2 text-sub hover:bg-neutralTrue-100 hover:text-ink"
            aria-label="Clear search"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {CLASS_FILTERS.map((filter) => {
          const isActive = activeClass === filter;
          const label =
            filter === 'all'
              ? locale === 'th'
                ? 'ทั้งหมด'
                : 'All'
              : getClassLabel(filter, locale);

          return (
            <button
              key={filter}
              type="button"
              onClick={() => onClassChange(filter)}
              className={cx(
                'rounded-2xl border px-4 py-2 text-sm font-semibold transition-all shadow-sm',
                isActive
                  ? 'border-primary-500/60 bg-primary-500 text-primary-text'
                  : 'border-sub-border bg-white text-sub hover:border-primary-300 hover:text-ink'
              )}
            >
              {filter === 'all' ? label : `${filter} ${label}`}
            </button>
          );
        })}
        <span className="ml-auto text-sm text-sub">
          {resultCount} {locale === 'th' ? 'รายการ' : 'results'}
        </span>
      </div>
    </div>
  );
}
