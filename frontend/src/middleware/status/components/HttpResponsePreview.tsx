import type { HttpStatusCode } from '../types/httpStatus';
import { StatusSummaryCard } from './StatusSummaryCard';
import { HttpResponseTechnicalBlock } from './HttpResponseTechnicalBlock';

interface HttpResponsePreviewProps {
  status: HttpStatusCode;
  /** แสดง mock HTTP headers / บรรทัดสถานะ — เฉพาะทีม IT */
  showTechnicalDetails?: boolean;
}

/** ใช้ในหน้า reference (detail) — summary + technical แนวตั้ง */
export function HttpResponsePreview({ status, showTechnicalDetails = false }: HttpResponsePreviewProps) {
  return (
    <div className="space-y-3">
      <StatusSummaryCard status={status} showTechnicalDetails={showTechnicalDetails} />
      {showTechnicalDetails ? <HttpResponseTechnicalBlock status={status} apiError={null} /> : null}
    </div>
  );
}
