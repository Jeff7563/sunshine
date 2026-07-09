import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import type { HttpStatusCode } from '../types/httpStatus';
import { useStatusLocale } from '../hooks/useStatusLocale';
import { getStatusTheme, TEAPOT_ACCENT } from '../utils/statusTheme';

interface HttpResponseTechnicalBlockProps {
  status: HttpStatusCode;
}

export function HttpResponseTechnicalBlock({ status }: HttpResponseTechnicalBlockProps) {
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
      : `<!-- ${status.name} -->`;

  const handleCopy = async () => {
    const markCopied = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };
    // navigator.clipboard ใช้ได้เฉพาะ secure context (https/localhost)
    // หน้านี้มักถูกเปิดผ่าน http (เช่น 10.10.10.70) ที่ clipboard API เป็น undefined
    // จึง fallback ไป execCommand('copy') ผ่าน textarea ชั่วคราว
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(statusLine);
        markCopied();
        return;
      } catch {
        // ตกไปใช้ fallback ด้านล่าง
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = statusLine;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) markCopied();
    } catch {
      // ignore
    }
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border font-mono text-sm bg-white shadow-sm ${isTeapot ? TEAPOT_ACCENT.cardBorder : 'border-sub-border'}`}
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
  );
}
