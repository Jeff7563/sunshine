// RegionAPI: Shared module
// File: shared\fetch.ts
// Purpose: Common helper utilities for API communication and typed responses.

import { API_URL, getHeaders, parseError } from './config';
import { clearAuthSession } from './authSession';

// ล้าง session เฉพาะเมื่อคำขอที่ล้มเหลวเป็น auth endpoint เท่านั้น
// เพื่อไม่ให้ระบบ logout ผู้ใช้เมื่อ API อื่น ๆ ส่ง 401 กลับมาในขณะที่ modal
// หรือ popup ยังเปิดอยู่
const isAuthEndpoint = (endpoint: string): boolean =>
  endpoint.startsWith('/api/auth');

export const requestJson = async <T>(
  endpoint: string,
  options: RequestInit,
  fallbackMessage: string
): Promise<T> => {
  let res: Response;
  
  // ตั้งค่า timeout 15000ms (15 วินาที) สำหรับทุกการเรียก API
  // หากเป็นเครื่อง local ที่ปิด backend หรือเน็ตเวิร์กช้า/เข้าไม่ถึง จะตัดทันทีและเข้า fallback mock
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      credentials: 'include',
      headers: {
        ...getHeaders(),
        ...(options.headers || {}),
      },
    });
    clearTimeout(timeoutId);
    console.log(`[API Connection Success] Connected to: ${endpoint}`);
  } catch (error) {
    clearTimeout(timeoutId);
    console.error(`[API Connection Error] Failed to connect to: ${endpoint}. Backend might be down or unreachable.`, error);
    throw error;
  }

  if (!res.ok) {
    // 401 จาก auth endpoint เท่านั้นที่จะถือเป็น session failure
    // 401 จาก API อื่น ๆ อาจเป็น error เฉพาะหน้า ไม่ควรบังคับ logout
    if (res.status === 401 && isAuthEndpoint(endpoint)) {
      clearAuthSession();
    }
    throw new Error(await parseError(res, fallbackMessage));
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
