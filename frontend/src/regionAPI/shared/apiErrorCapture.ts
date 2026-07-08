// RegionAPI: Shared module
// File: shared/apiErrorCapture.ts
// Purpose: Persist API errors keyed by id so /status/:code can show the exact
//   error that triggered *that* redirect — not just "whatever failed most recently"
//   (a shared "last error" key gets overwritten if another request fails around
//   the same time, e.g. a page firing several API calls in parallel on mount).
// TODO(temp): ลบเมื่อ backend แก้ 500 แล้ว — ใช้ debug ชั่วคราว

export interface CapturedApiError {
  endpoint: string;
  method: string;
  status: number;
  message: string;
  body: string;
  /** request payload ที่ส่งไป — ใช้ช่วยหาว่า input อะไรทำให้ backend error, ไม่เก็บของ auth endpoint (มี password) */
  requestBody?: string;
  timestamp: number;
}

const STORAGE_KEY = 'sunshine:apiErrors';
const MAX_ENTRIES = 20;

type StoredErrors = Record<string, CapturedApiError>;

const readStore = (): StoredErrors => {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}') as StoredErrors;
  } catch {
    return {};
  }
};

const writeStore = (store: StoredErrors): void => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota / private mode errors.
  }
};

const generateErrorId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const captureApiError = (error: CapturedApiError): string => {
  const id = generateErrorId();

  if (typeof window !== 'undefined') {
    const store = readStore();
    store[id] = error;

    // ตัดของเก่าทิ้ง เก็บแค่ MAX_ENTRIES ล่าสุด กัน sessionStorage บวมไม่จำกัด
    const trimmed = Object.entries(store)
      .sort((a, b) => b[1].timestamp - a[1].timestamp)
      .slice(0, MAX_ENTRIES);
    writeStore(Object.fromEntries(trimmed));
  }

  console.error('[API Error]', { id, ...error });
  return id;
};

export const getApiErrorById = (id: string | null | undefined): CapturedApiError | null => {
  if (typeof window === 'undefined' || !id) return null;
  return readStore()[id] ?? null;
};

export const clearApiErrors = (): void => {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(STORAGE_KEY);
};
