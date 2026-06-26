export const normalizeDocumentCode = (value: string): string =>
  value.toUpperCase().replace(/[^A-Z0-9-]/g, '');

export const isValidDocumentCode = (value: string): boolean =>
  value.trim().length > 0;
