import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { getStatusByCode, getStatusDescription } from '../data/httpStatusCodes';
import { MiddlewarePageShell } from '../components/MiddlewarePageShell';
import { StatusBadge } from '../components/StatusBadge';
import { StatusFlagBadge } from '../components/StatusFlagBadge';
import { HttpResponsePreview } from '../components/HttpResponsePreview';
import { useStatusLocale } from '../hooks/useStatusLocale';
import { useStatusDiagnosticsAccess } from '../hooks/useStatusDiagnosticsAccess';
import { getStatusTheme, TEAPOT_ACCENT } from '../utils/statusTheme';

function HttpStatusDetailContent() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { locale } = useStatusLocale();
  const canViewDiagnostics = useStatusDiagnosticsAccess();

  const statusCode = Number(code);
  const status = Number.isFinite(statusCode) ? getStatusByCode(statusCode) : undefined;

  if (!status) {
    return (
      <div className="space-y-6 text-center py-16">
        <p className="font-mono text-6xl font-bold text-primary-500">404</p>
        <h1 className="text-xl font-semibold text-ink">
          {locale === 'th' ? 'ไม่พบรหัสสถานะนี้' : 'Status code not found'}
        </h1>
        <p className="text-sm text-neutralTrue-600">
          {locale === 'th'
            ? `รหัส "${code}" ไม่มีใน RFC 9110`
            : `"${code}" is not a registered RFC 9110 status code`}
        </p>
        <Link
          to="/middleware/http-status"
          className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2 text-sm font-semibold text-primary-text hover:bg-primary-600"
        >
          <ArrowLeft className="h-4 w-4" />
          {locale === 'th' ? 'กลับไปรายการ' : 'Back to list'}
        </Link>
      </div>
    );
  }

  const theme = getStatusTheme(status.class);
  const isTeapot = status.code === 418;
  const description = getStatusDescription(status, locale);
  const mdnUrl = `https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/${status.code}`;

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={() => navigate('/middleware/http-status')}
        className="inline-flex items-center gap-2 text-sm text-neutralTrue-600 transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        {locale === 'th' ? 'กลับไปรายการทั้งหมด' : 'Back to all status codes'}
      </button>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge statusClass={status.class} />
          {status.flags?.map((flag) => (
            <StatusFlagBadge key={flag} flag={flag} />
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <span
            className={`font-mono text-6xl font-bold tracking-tight sm:text-7xl ${
              isTeapot ? 'text-amber-600' : theme.statusLine
            }`}
          >
            {status.code}
          </span>
          <h1 className="pb-2 text-2xl font-bold text-ink sm:text-3xl">{status.name}</h1>
        </div>

        <p className="max-w-3xl text-base leading-relaxed text-neutralTrue-700">{description}</p>

        <a
          href={mdnUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-colors ${
            isTeapot
              ? `${TEAPOT_ACCENT.badge} ${TEAPOT_ACCENT.badgeText} hover:bg-amber-500/30`
              : 'border-sub-border bg-white text-ink hover:border-primary-300 hover:bg-neutralTrue-50 shadow-sm'
          }`}
        >
          <ExternalLink className="h-4 w-4" />
          MDN — {status.code} {status.name}
        </a>
      </div>

      <HttpResponsePreview status={status} showTechnicalDetails={canViewDiagnostics} />

      <div className="rounded-2xl border border-sub-border bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-sub">
          {locale === 'th' ? 'ข้อมูลเพิ่มเติม' : 'Details'}
        </h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-[10px] uppercase tracking-widest text-sub">
              {locale === 'th' ? 'กลุ่ม' : 'Class'}
            </dt>
            <dd className="mt-1 font-mono text-sm text-ink">{status.class}</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-widest text-sub">
              {locale === 'th' ? 'ชื่อมาตรฐาน' : 'Standard Name'}
            </dt>
            <dd className="mt-1 text-sm text-ink">{status.name}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[10px] uppercase tracking-widest text-sub">
              {locale === 'th' ? 'คำอธิบาย (อีกภาษา)' : 'Alternate description'}
            </dt>
            <dd className="mt-1 text-sm text-neutralTrue-600">
              {locale === 'th' ? status.descriptionEn : status.descriptionTh}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export default function HttpStatusDetailPage() {
  return (
    <MiddlewarePageShell>
      <HttpStatusDetailContent />
    </MiddlewarePageShell>
  );
}
