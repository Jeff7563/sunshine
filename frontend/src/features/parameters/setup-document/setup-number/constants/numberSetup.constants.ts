import type { DocumentItem, FormatConfig } from '../types';

export const FALLBACK_BRANCH_CODE = 'BKK';
export const FALLBACK_DOCUMENT_CODE = 'XX';
export const STORAGE_KEY_DOCUMENTS = 'setup-number-documents';
export const STORAGE_KEY_FORMAT = 'setup-number-format-config';

export const INITIAL_DOCUMENTS: DocumentItem[] = [];

export const initialFormatConfig: FormatConfig = {
  branchCode: FALLBACK_BRANCH_CODE,
  separator: '-',
  yearFormat: '4',
  runningDigits: 5,
  includeMonth: true,
};
