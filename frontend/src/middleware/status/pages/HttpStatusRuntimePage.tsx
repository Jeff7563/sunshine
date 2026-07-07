import { useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Home, RefreshCcw, LogIn, ShieldOff } from 'lucide-react';
import { getStatusByCode, getStatusDescription } from '../data/httpStatusCodes';
import { MiddlewarePageShell } from '../components/MiddlewarePageShell';
import { StatusBadge } from '../components/StatusBadge';
import { StatusFlagBadge } from '../components/StatusFlagBadge';
import { StatusSummaryCard } from '../components/StatusSummaryCard';
import { HttpResponseTechnicalBlock } from '../components/HttpResponseTechnicalBlock';
import { useStatusLocale } from '../hooks/useStatusLocale';
import { useStatusDiagnosticsAccess } from '../hooks/useStatusDiagnosticsAccess';
import { useStatusBackNavigation } from '../hooks/useStatusBackNavigation';
import { getStatusTheme, TEAPOT_ACCENT } from '../utils/statusTheme';
import { mwUI } from '../ui';
import { getApiErrorById } from '@/regionAPI/shared/apiErrorCapture';
import { enableSessionStatusBypass } from '@/regionAPI/shared/statusRedirect';

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

function RuntimeStatusContent() {
  const { code } = useParams<{ code: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const q = useQuery();
  const { locale } = useStatusLocale();
  const canViewDiagnostics = useStatusDiagnosticsAccess();

  const statusCode = Number(code);
  const status = Number.isFinite(statusCode) ? getStatusByCode(statusCode) : undefined;
  const goBack = useStatusBackNavigation(Number.isFinite(statusCode) ? statusCode : 404);

  const from = q.get('from') || '';
  const reqUrl = q.get('url') || '';
  // ผูกด้วย errId เฉพาะของ redirect ครั้งนี้ กัน error ของ request อื่นที่พังพร้อมกันมาแทน
  const lastApiError = getApiErrorById(q.get('errId'));

  const handleTempBypass = () => {
    enableSessionStatusBypass();
    navigate(from || '/dashboard', { replace: true });
  };

  const userActions = (statusCode: number): string[] => {
    // Thai-first: actionable next steps for end users
    if (statusCode === 401) {
      return [
        'กด “เข้าสู่ระบบ” และลองทำรายการใหม่อีกครั้ง',
        'ถ้ายังขึ้นซ้ำ ให้ปิด/เปิดเบราว์เซอร์ใหม่ แล้วเข้าสู่ระบบอีกครั้ง',
      ];
    }
    if (statusCode === 403) {
      return [
        'ตรวจสอบว่าใช้บัญชีผู้ใช้ที่ถูกต้อง (สิทธิ์ถูกต้อง)',
        'หากต้องใช้งานจริง ให้ติดต่อผู้ดูแลระบบเพื่อเพิ่มสิทธิ์',
      ];
    }
    if (statusCode === 404) {
      return [
        'ตรวจสอบลิงก์/เมนูที่กดว่าเลือกถูกหน้าหรือไม่',
        'ลองกลับไปหน้าก่อนหน้า แล้วเข้าผ่านเมนูของระบบอีกครั้ง',
      ];
    }
    if (statusCode === 408) {
      return [
        'ตรวจสอบอินเทอร์เน็ต/สัญญาณเครือข่าย แล้วกด “ลองใหม่”',
        'ถ้าเป็นงานที่ต้องบันทึกข้อมูล ให้ตรวจสอบว่ารายการถูกบันทึกแล้วหรือยัง',
      ];
    }
    if (statusCode === 429) {
      return [
        'รอสักครู่ (เช่น 30–60 วินาที) แล้วกด “ลองใหม่”',
        'หลีกเลี่ยงการกดซ้ำ/รีเฟรชถี่ ๆ เพราะจะทำให้ช้าลง',
      ];
    }
    if (statusCode === 503) {
      return [
        'ระบบอาจปิดปรับปรุงหรือมีโหลดสูง ให้รอสักครู่แล้วลองใหม่',
        'ถ้าใช้งานไม่ได้ต่อเนื่อง ให้แจ้งทีม DT/IT พร้อมรหัสสถานะและเวลาที่เกิดเหตุ',
      ];
    }
    if (statusCode >= 500) {
      return [
        'กด “ลองใหม่” อีกครั้ง',
        'ถ้ายังไม่หาย ให้แจ้งทีม DT/IT พร้อมรหัสสถานะและขั้นตอนที่ทำก่อนเกิดปัญหา',
      ];
    }
    return ['ลองกลับไปหน้าก่อนหน้า หรือกลับไปหน้า Dashboard แล้วทำรายการใหม่อีกครั้ง'];
  };

  if (!status) {
    return (
      <div className="space-y-6 py-12 text-center">
        <p className="font-mono text-8xl font-bold leading-none text-primary-500 sm:text-9xl">404</p>
        <h1 className="text-4xl font-bold text-ink sm:text-5xl">
          {locale === 'th' ? 'ไม่พบหน้าที่ต้องการ' : 'Page not found'}
        </h1>
        <p className="text-sm text-neutralTrue-600">
          {locale === 'th'
            ? 'URL นี้ไม่มีอยู่ในระบบ'
            : 'This URL does not exist in this application'}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={goBack}
            className={mwUI.button.ghost}
          >
            <ArrowLeft className="h-4 w-4" />
            {locale === 'th' ? 'ย้อนกลับ' : 'Back'}
          </button>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2 text-sm font-semibold text-primary-text hover:bg-primary-600"
          >
            <Home className="h-4 w-4" />
            {locale === 'th' ? 'ไปหน้า Dashboard' : 'Go to Dashboard'}
          </Link>
        </div>
      </div>
    );
  }

  const theme = getStatusTheme(status.class);
  const isTeapot = status.code === 418;
  const description = getStatusDescription(status, locale);

  const actionHint =
    status.code === 401
      ? locale === 'th'
        ? 'กรุณาเข้าสู่ระบบใหม่'
        : 'Please sign in again'
      : status.code === 403
        ? locale === 'th'
          ? 'คุณไม่มีสิทธิ์เข้าถึงรายการนี้'
          : 'You do not have permission to access this'
        : status.code === 404
          ? locale === 'th'
            ? 'ไม่พบหน้าหรือข้อมูลที่คุณต้องการ'
            : 'The page or resource was not found'
          : status.code === 429
            ? locale === 'th'
              ? 'มีการเรียกใช้งานถี่เกินไป กรุณารอสักครู่แล้วลองใหม่'
              : 'Too many requests. Please wait and retry'
            : status.code >= 500
              ? locale === 'th'
                ? 'ระบบขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้ง'
                : 'Service is temporarily unavailable. Please retry'
              : '';

  const canRetry = status.code === 408 || status.code === 429 || status.code >= 500;
  const actions = userActions(status.code);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          className={mwUI.button.link}
        >
          <ArrowLeft className="h-4 w-4" />
          {locale === 'th' ? 'ย้อนกลับ' : 'Back'}
        </button>

        <div className="flex items-center gap-2">
          <Link
            to="/dashboard"
            className={mwUI.button.pill}
          >
            <Home className="h-4 w-4" />
            {locale === 'th' ? 'Dashboard' : 'Dashboard'}
          </Link>
          <Link
            to="/login"
            className={mwUI.button.pill}
          >
            <LogIn className="h-4 w-4" />
            {locale === 'th' ? 'เข้าสู่ระบบ' : 'Login'}
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge statusClass={status.class} />
          {status.flags?.map((flag) => (
            <StatusFlagBadge key={flag} flag={flag} />
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end sm:gap-4">
          <span
            className={`font-mono text-8xl font-bold leading-none tracking-tight sm:text-9xl ${
              isTeapot ? 'text-amber-600' : theme.statusLine
            }`}
          >
            {status.code}
          </span>
          <h1 className="pb-1 text-4xl font-bold text-ink sm:pb-2 sm:text-5xl">{status.name}</h1>
        </div>

        <p className="max-w-3xl text-base leading-relaxed text-neutralTrue-700">
          {actionHint || description}
        </p>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:items-stretch">
          <div className={`${mwUI.card.base} ${mwUI.card.pad4} h-full`}>
            <h2 className={mwUI.text.cardTitle}>
              {locale === 'th' ? 'สิ่งที่คุณทำได้' : 'What you can do'}
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-neutralTrue-700">
              {actions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>

          <StatusSummaryCard
            status={status}
            showTechnicalDetails={canViewDiagnostics}
          />
        </div>

        {canViewDiagnostics ? <HttpResponseTechnicalBlock status={status} /> : null}

        {canViewDiagnostics && (from || reqUrl) && (
          <div className={`${mwUI.card.base} ${mwUI.card.pad4}`}>
            <p className={mwUI.text.microTitle}>
              {locale === 'th' ? 'รายละเอียด (สำหรับตรวจสอบ)' : 'Diagnostics'}
            </p>
            <div className="mt-2 space-y-1 text-xs text-neutralTrue-700">
              {from && (
                <p>
                  <span className="text-sub">from:</span> <span className="font-mono">{from}</span>
                </p>
              )}
              {reqUrl && (
                <p>
                  <span className="text-sub">url:</span> <span className="font-mono">{reqUrl}</span>
                </p>
              )}
              <p>
                <span className="text-sub">path:</span>{' '}
                <span className="font-mono">{location.pathname}</span>
              </p>
              {lastApiError && (
                <>
                  <p className="pt-2">
                    <span className="text-sub">method:</span>{' '}
                    <span className="font-mono">{lastApiError.method}</span>
                  </p>
                  <p>
                    <span className="text-sub">message:</span>{' '}
                    <span className="font-mono text-red-700">{lastApiError.message}</span>
                  </p>
                  {lastApiError.body && lastApiError.body !== lastApiError.message && (
                    <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-neutralTrue-100 p-2 font-mono text-[11px] whitespace-pre-wrap break-all">
                      {lastApiError.body}
                    </pre>
                  )}
                  {lastApiError.requestBody && (
                    <>
                      <p className="pt-2">
                        <span className="text-sub">
                          {locale === 'th' ? 'ข้อมูลที่ส่งไป (request payload):' : 'request payload:'}
                        </span>
                      </p>
                      <pre className="mt-1 max-h-40 overflow-auto rounded-lg bg-neutralTrue-100 p-2 font-mono text-[11px] whitespace-pre-wrap break-all">
                        {lastApiError.requestBody}
                      </pre>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={goBack}
          className={mwUI.button.ghost}
        >
          <ArrowLeft className="h-4 w-4" />
          {locale === 'th' ? 'กลับหน้าก่อนหน้า' : 'Go back'}
        </button>

        {canRetry && (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              isTeapot
                ? `${TEAPOT_ACCENT.badge} ${TEAPOT_ACCENT.badgeText} hover:bg-amber-500/30`
                : 'border-primary-500/60 bg-primary-500 text-primary-text hover:bg-primary-600 shadow-sm'
            }`}
          >
            <RefreshCcw className="h-4 w-4" />
            {locale === 'th' ? 'ลองใหม่' : 'Retry'}
          </button>
        )}

        {/* [ชั่วคราว] ปุ่ม bypass สำหรับ dev ที่ติดหน้า status ระหว่างแก้งาน — ปิดเองเมื่อรีเฟรชหน้า */}
        <button
          type="button"
          onClick={handleTempBypass}
          className="ml-auto inline-flex items-center gap-2 rounded-xl border border-amber-500 bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-200"
        >
          <ShieldOff className="h-4 w-4" />
          {locale === 'th' ? 'Bypass ชั่วคราว (จนกว่าจะรีเฟรชหน้า)' : 'Temporary bypass (until page refresh)'}
        </button>
      </div>
    </div>
  );
}

export default function HttpStatusRuntimePage() {
  return (
    <MiddlewarePageShell>
      <RuntimeStatusContent />
    </MiddlewarePageShell>
  );
}

