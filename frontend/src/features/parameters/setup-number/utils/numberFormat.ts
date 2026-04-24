import type { FormatConfig } from '../types';
import { FALLBACK_BRANCH_CODE, FALLBACK_DOCUMENT_CODE } from '../constants/numberSetup.constants';

export interface BuildRunningPreviewInput {
  branchCode: string;
  docCode: string;
  separator: FormatConfig['separator'];
  yearFormat: FormatConfig['yearFormat'];
  includeMonth: boolean;
  runningDigits: FormatConfig['runningDigits'];
}

export const buildRunningPreview = ({
  branchCode,
  docCode,
  separator,
  yearFormat,
  includeMonth,
  runningDigits,
}: BuildRunningPreviewInput): string => {
  const now = new Date();
  const buddhistYear = String(now.getFullYear() + 543);
  const year = yearFormat === '4' ? buddhistYear : buddhistYear.slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const running = '1'.padStart(runningDigits, '0');
  const parts = [
    branchCode.trim() || FALLBACK_BRANCH_CODE,
    docCode.trim() || FALLBACK_DOCUMENT_CODE,
    year,
  ];

  if (includeMonth) {
    parts.push(month);
  }

  parts.push(running);
  return parts.join(separator);
};
