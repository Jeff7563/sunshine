import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import type { HttpStatusCode } from '../types/httpStatus';
import { useStatusLocale } from '../hooks/useStatusLocale';
import { getStatusTheme, TEAPOT_ACCENT } from '../utils/statusTheme';
import { mwUI } from '../ui';

interface HttpResponsePreviewProps {
  status: HttpStatusCode;
}

export function HttpResponsePreview({ status }: HttpResponsePreviewProps) {
  const { locale } = useStatusLocale();
  const theme = getStatusTheme(status.class);
  const isTeapot = status.code === 418;
  const [copied, setCopied] = useState(false);

  const statusLine = `HTTP/1.1 ${status.code} ${status.name}`;
  const now = new Date().toUTCString();

  const headers = [
    `Date: ${now}`,
    'Content-Type: text/html; charset=utf-8',
    'Connection: close',
    ...(status.code === 301 || status.code === 302 || status.code === 307 || status.code === 308
      ? ['Location: https://example.com/new-resource']
      : []),
    ...(status.code === 401 || status.code === 407 || status.code === 511
      ? ['WWW-Authenticate: Bearer realm="example"']
      : []),
    ...(status.code === 429 ? ['Retry-After: 60'] : []),
    ...(status.code === 503 ? ['Retry-After: 120'] : []),
  ];

  const body =
    status.code === 418
      ? locale === 'th'
        ? '<html><body><h1>418 I\'m a teapot</h1><p>กาน้ำชาปฏิเสธการชงกาแฟ</p></body></html>'
        : '<html><body><h1>418 I\'m a teapot</h1><p>Short and stout.</p></body></html>'
      : locale === 'th'
        ? `<!-- ${status.name} -->`
        : `<!-- ${status.name} -->`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(statusLine);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-3">
      <div className={`${mwUI.card.base} ${mwUI.card.pad4}`}>
        <p className="text-sm font-semibold text-ink">
          {locale === 'th' ? 'สรุปเหตุการณ์' : 'What happened'}
        </p>
        <p className="mt-1 text-sm text-neutralTrue-700">
          {locale === 'th'
            ? `ระบบได้รับการตอบกลับจากเซิร์ฟเวอร์เป็นรหัส ${status.code} (${status.name})`
            : `The server responded with ${status.code} (${status.name}).`}
        </p>
        <p className="mt-1 text-xs text-sub">
          {locale === 'th'
            ? 'ด้านล่างเป็น “ตัวอย่างรูปแบบการตอบกลับ (HTTP response)” เพื่อใช้สำหรับตรวจสอบ/แจ้งทีมเทคนิค'
            : 'Below is an example HTTP response format for diagnostics.'}
        </p>
      </div>

      <div
        className={`overflow-hidden rounded-2xl border font-mono text-sm bg-white shadow-sm ${isTeapot ? `${TEAPOT_ACCENT.cardBorder}` : 'border-sub-border'}`}
      >
        <div className="flex items-center justify-between border-b border-sub-border px-4 py-3 bg-neutralTrue-50">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-red-500/80" />
            <div className="h-3 w-3 rounded-full bg-amber-500/80" />
            <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
            <span className="ml-2 text-[10px] font-bold uppercase tracking-widest text-sub">
              {locale === 'th' ? 'ตัวอย่าง HTTP Response' : 'HTTP Response (Example)'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-xl border border-sub-border bg-white px-3 py-1.5 text-[11px] text-ink transition-colors hover:border-primary-300 hover:bg-neutralTrue-50"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? (locale === 'th' ? 'คัดลอกแล้ว' : 'Copied') : locale === 'th' ? 'คัดลอกบรรทัดสถานะ' : 'Copy status line'}
          </button>
        </div>

        <div className="space-y-1 p-4 bg-white">
          <p className={`text-base font-bold ${isTeapot ? 'text-amber-600' : theme.statusLine}`}>
            {statusLine}
          </p>
          {headers.map((header) => (
            <p key={header} className="text-neutralTrue-700">
              {header}
            </p>
          ))}
          <p className="pt-2 text-neutralTrue-300" />
          <p className="text-neutralTrue-600">{body}</p>
        </div>
      </div>
    </div>
  );
}
