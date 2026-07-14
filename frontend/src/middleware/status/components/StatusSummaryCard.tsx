import type { HttpStatusCode } from '../types/httpStatus';
import { useStatusLocale } from '../hooks/useStatusLocale';
import { mwUI } from '../ui';

interface StatusSummaryCardProps {
  status: HttpStatusCode;
  showTechnicalDetails?: boolean;
  className?: string;
}

export function StatusSummaryCard({
  status,
  showTechnicalDetails = false,
  className = '',
}: StatusSummaryCardProps) {
  const { locale } = useStatusLocale();

  return (
    <div className={`${mwUI.card.base} ${mwUI.card.pad4} h-full ${className}`.trim()}>
      <p className={mwUI.text.cardTitle}>
        {locale === 'th' ? 'สรุปเหตุการณ์' : 'What happened'}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-neutralTrue-700">
        {locale === 'th'
          ? `ระบบไม่สามารถดำเนินการได้ในขณะนี้ (รหัส ${status.code})`
          : `The system could not complete this request (code ${status.code}).`}
      </p>
      {!showTechnicalDetails ? (
        <p className="mt-2 text-sm leading-relaxed text-neutralTrue-600">
          {locale === 'th'
            ? 'หากยังใช้งานไม่ได้ กรุณาแจ้งทีม DT/IT พร้อมรหัสสถานะและเวลาที่เกิดปัญหา'
            : 'If the issue continues, contact DT/IT with the status code and time.'}
        </p>
      ) : (
        <p className="mt-2 text-xs text-sub">
          {locale === 'th'
            ? 'ด้านล่างเป็น log ของ request จริงที่เกิด error สำหรับตรวจสอบทางเทคนิค'
            : 'Below is the real request log for this error, for technical diagnostics.'}
        </p>
      )}
    </div>
  );
}
