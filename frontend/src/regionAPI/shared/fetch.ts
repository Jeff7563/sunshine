// RegionAPI: Shared module
// File: shared\fetch.ts
// Purpose: Common helper utilities for API communication and typed responses.

import { API_URL, getHeaders, parseError } from './config';
import { clearAuthSession } from './authSession';
import { redirectToStatusPage, redirectToOffline } from './statusRedirect';
import { captureApiError } from './apiErrorCapture';

export interface RequestJsonOptions {
  /** default true — false = throw error without redirecting to /status/:code */
  redirectOnError?: boolean;
}

// ล้าง session เฉพาะเมื่อคำขอที่ล้มเหลวเป็น auth endpoint เท่านั้น
// เพื่อไม่ให้ระบบ logout ผู้ใช้เมื่อ API อื่น ๆ ส่ง 401 กลับมาในขณะที่ modal
// หรือ popup ยังเปิดอยู่
const isAuthEndpoint = (endpoint: string): boolean =>
  endpoint.startsWith('/api/auth');

const fetchWithBase = async (
  baseUrl: string,
  endpoint: string,
  options: RequestInit,
  controller: AbortController,
): Promise<Response> => {
  return fetch(`${baseUrl}${endpoint}`, {
    ...options,
    signal: controller.signal,
    credentials: 'include',
    headers: {
      ...getHeaders(),
      ...(options.headers || {}),
    },
  });
};

export const requestJson = async <T>(
  endpoint: string,
  options: RequestInit,
  fallbackMessage: string,
  requestOptions: RequestJsonOptions = {},
): Promise<T> => {
  let res: Response;

  // ตั้งค่า timeout 15000ms (15 วินาที) สำหรับทุกการเรียก API
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    res = await fetchWithBase(API_URL, endpoint, options, controller);
  } catch (error) {
    // เชื่อมต่อ backend ไม่ได้ (network error / abort) → หน้า 503
    redirectToOffline(endpoint);
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }

  if (!res.ok) {
    const errorBodyText = await res.clone().text().catch(() => '');
    const errorMessage = await parseError(res, fallbackMessage);

    // ไม่เก็บ request body ของ auth endpoint เพราะอาจมี password ปนอยู่
    const requestBody =
      !isAuthEndpoint(endpoint) && typeof options.body === 'string'
        ? options.body.slice(0, 2000)
        : undefined;

    const errorId = captureApiError({
      endpoint,
      method: (options.method || 'GET').toUpperCase(),
      status: res.status,
      message: errorMessage,
      body: errorBodyText.slice(0, 2000),
      requestBody,
      timestamp: Date.now(),
    });

    // 401 จาก auth endpoint เท่านั้นที่จะถือเป็น session failure
    // 401 จาก API อื่น ๆ อาจเป็น error เฉพาะหน้า ไม่ควรบังคับ logout
    if (res.status === 401 && isAuthEndpoint(endpoint)) {
      clearAuthSession();
    }
    // error ที่ผู้ใช้ควรเห็นเป็นหน้าเต็ม (408/429/5xx) → เด้ง /status/:code
    if (requestOptions.redirectOnError !== false) {
      redirectToStatusPage(res.status, endpoint, errorId);
    }
    throw new Error(errorMessage);
  }

  if (res.status === 204 || res.headers.get('content-length') === '0') {
    return undefined as T;
  }

  try {
    return (await res.json()) as T;
  } catch {
    return undefined as T;
  }
};
