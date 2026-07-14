import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import type { HttpStatusCode } from '../types/httpStatus';
import type { CapturedApiError } from '@/regionAPI/shared/apiErrorCapture';
import { useStatusLocale } from '../hooks/useStatusLocale';
import { getStatusTheme, TEAPOT_ACCENT } from '../utils/statusTheme';

interface HttpResponseTechnicalBlockProps {
  status: HttpStatusCode;
  apiError: CapturedApiError | null;
}

const pad2 = (n: number): string => String(n).padStart(2, '0');

// วว/ดด/ปปปป (ค.ศ.) ชม:นาที:วินาที — อ่านง่ายกว่า ISO string
const formatReadableTime = (timestamp: number): string => {
  const d = new Date(timestamp);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
};

export function HttpResponseTechnicalBlock({ status, apiError }: HttpResponseTechnicalBlockProps) {
  const { locale } = useStatusLocale();
  const theme = getStatusTheme(status.class);
  const isTeapot = status.code === 418;
  const [copied, setCopied] = useState(false);

  const statusLine = `HTTP/1.1 ${apiError?.status ?? status.code} ${status.name}`;

  const logLines: string[] = [statusLine];
  if (apiError) {
    logLines.push(`Time: ${formatReadableTime(apiError.timestamp)}`);
    logLines.push(`Method: ${apiError.method}`);
    logLines.push(`Endpoint: ${apiError.endpoint}`);
    logLines.push(`Message: ${apiError.message}`);
    if (apiError.body && apiError.body !== apiError.message) {
      logLines.push('', 'Response body:', apiError.body);
    }
    if (apiError.requestBody) {
      logLines.push('', 'Request payload:', apiError.requestBody);
    }
  }
  const fullLog = logLines.join('\n');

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
        await navigator.clipboard.writeText(fullLog);
        markCopied();
        return;
      } catch {
        // ตกไปใช้ fallback ด้านล่าง
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = fullLog;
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
        <span className="text-[10px] font-bold uppercase tracking-widest text-sub">
          {locale === 'th' ? 'HTTP Error Log' : 'HTTP Error Log'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-xl border border-sub-border bg-white px-3 py-1.5 text-[11px] text-ink transition-colors hover:border-primary-300 hover:bg-neutralTrue-50"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? (locale === 'th' ? 'คัดลอกแล้ว' : 'Copied') : locale === 'th' ? 'คัดลอก log' : 'Copy log'}
        </button>
      </div>

      <div className="space-y-1 p-4 bg-white">
        <p className={`text-base font-bold ${isTeapot ? 'text-amber-600' : theme.statusLine}`}>
          {statusLine}
        </p>

        {apiError ? (
          <>
            <p className="text-neutralTrue-700">Time: {formatReadableTime(apiError.timestamp)}</p>
            <p className="text-neutralTrue-700">Method: {apiError.method}</p>
            <p className="text-neutralTrue-700 break-all">Endpoint: {apiError.endpoint}</p>
            <p className="text-red-700 break-all">Message: {apiError.message}</p>
            {apiError.body && apiError.body !== apiError.message && (
              <>
                <p className="pt-2 text-sub">Response body:</p>
                <pre className="max-h-40 overflow-auto rounded-lg bg-neutralTrue-100 p-2 font-mono text-[11px] whitespace-pre-wrap break-all">
                  {apiError.body}
                </pre>
              </>
            )}
            {apiError.requestBody && (
              <>
                <p className="pt-2 text-sub">Request payload:</p>
                <pre className="max-h-40 overflow-auto rounded-lg bg-neutralTrue-100 p-2 font-mono text-[11px] whitespace-pre-wrap break-all">
                  {apiError.requestBody}
                </pre>
              </>
            )}
          </>
        ) : (
          <p className="pt-2 text-neutralTrue-500">
            {locale === 'th'
              ? 'ไม่มี log ของ request ที่พาไปหน้านี้ (ผู้ใช้อาจเข้าหน้านี้โดยตรง ไม่ได้มาจาก error redirect)'
              : 'No captured request log for this redirect (page may have been opened directly).'}
          </p>
        )}
      </div>
    </div>
  );
}
