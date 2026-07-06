// RegionAPI: Shared module
// File: shared/apiErrorCapture.ts
// Purpose: Persist last API error so /status/:code can show backend message after redirect.
// TODO(temp): ลบเมื่อ backend แก้ 500 แล้ว — ใช้ debug ชั่วคราว

export interface CapturedApiError {
  endpoint: string;
  status: number;
  message: string;
  body: string;
  timestamp: number;
}

const STORAGE_KEY = 'sunshine:lastApiError';

export const captureApiError = (error: CapturedApiError): void => {
  if (typeof window === 'undefined') return;

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(error));
  } catch {
    // Ignore quota / private mode errors.
  }

  console.error('[API Error]', error);
};

export const getLastApiError = (): CapturedApiError | null => {
  if (typeof window === 'undefined') return null;

  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CapturedApiError;
  } catch {
    return null;
  }
};

export const clearLastApiError = (): void => {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(STORAGE_KEY);
};
