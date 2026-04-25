const DOCUMENT_CODE_REGEX = /^[A-Z]{2}$/;

export const normalizeDocumentCode = (value: string): string =>
  value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);

export const isValidDocumentCode = (value: string): boolean =>
  DOCUMENT_CODE_REGEX.test(value.trim().toUpperCase());
