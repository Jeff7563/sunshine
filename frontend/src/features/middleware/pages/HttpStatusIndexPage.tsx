import { useMemo, useState } from 'react';
import { HTTP_STATUS_CODES, STATUS_CLASS_META } from '../data/httpStatusCodes';
import { getStatusDescription } from '../data/httpStatusCodes';
import type { StatusClass } from '../types/httpStatus';
import { MiddlewarePageShell } from '../components/MiddlewarePageShell';
import { StatusSearchBar } from '../components/StatusSearchBar';
import { StatusClassSection } from '../components/StatusClassSection';
import { useStatusLocale } from '../hooks/useStatusLocale';
import { getStatusTheme } from '../utils/statusTheme';
import { mwUI } from '../ui';

function HttpStatusIndexContent() {
  const { locale } = useStatusLocale();
  const [query, setQuery] = useState('');
  const [activeClass, setActiveClass] = useState<StatusClass | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HTTP_STATUS_CODES.filter((status) => {
      if (activeClass !== 'all' && status.class !== activeClass) return false;
      if (!q) return true;
      const desc = getStatusDescription(status, locale).toLowerCase();
      return (
        String(status.code).includes(q) ||
        status.name.toLowerCase().includes(q) ||
        desc.includes(q)
      );
    });
  }, [query, activeClass, locale]);

  const grouped = useMemo(() => {
    return STATUS_CLASS_META.map((meta) => ({
      meta,
      statuses: filtered.filter((s) => s.class === meta.class),
    }));
  }, [filtered]);

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h1 className={mwUI.text.h1}>
          {locale === 'th' ? 'รหัสสถานะ HTTP' : 'HTTP Response Status Codes'}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-neutralTrue-600">
          {locale === 'th'
            ? 'รหัสสถานะบ่งบอกว่าคำขอ HTTP สำเร็จหรือไม่ แบ่งเป็น 5 กลุ่มตาม RFC 9110'
            : 'Status codes indicate whether an HTTP request was successfully completed. Grouped in five classes per RFC 9110.'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {STATUS_CLASS_META.map((meta) => {
          const theme = getStatusTheme(meta.class);
          const count = HTTP_STATUS_CODES.filter((s) => s.class === meta.class).length;
          return (
            <button
              key={meta.class}
              type="button"
              onClick={() => setActiveClass(meta.class)}
              className={`rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 ${theme.border} bg-white hover:shadow-sm`}
            >
              <p className={`font-mono text-2xl font-bold ${theme.statusLine}`}>{count}</p>
              <p className="mt-1 text-xs font-semibold text-ink">{meta.class}</p>
              <p className="text-[10px] text-sub">
                {locale === 'th' ? meta.labelTh : meta.labelEn}
              </p>
            </button>
          );
        })}
      </div>

      <StatusSearchBar
        query={query}
        onQueryChange={setQuery}
        activeClass={activeClass}
        onClassChange={setActiveClass}
        resultCount={filtered.length}
      />

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-sub-border bg-white py-16 text-center shadow-sm">
          <p className="text-sm text-neutralTrue-600">
            {locale === 'th' ? 'ไม่พบรหัสสถานะที่ตรงกับการค้นหา' : 'No status codes match your search'}
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {grouped.map(({ meta, statuses }) => (
            <StatusClassSection key={meta.class} meta={meta} statuses={statuses} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function HttpStatusIndexPage() {
  return (
    <MiddlewarePageShell>
      <HttpStatusIndexContent />
    </MiddlewarePageShell>
  );
}
