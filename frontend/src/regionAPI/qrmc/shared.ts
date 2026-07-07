// RegionAPI: qrmc shared helper
// File: qrmc/shared.ts
// Purpose: multipart file upload — requestJson always forces a JSON Content-Type,
// so file uploads must call fetch directly and let the browser set the boundary.

import { API_URL, getHeaders } from '../shared/config';
import { unwrapRow, type ApiResponse } from '../og/shared';

export const uploadCsv = async <T>(endpoint: string, file: File, fallbackMessage: string): Promise<T | undefined> => {
  const formData = new FormData();
  formData.append('file', file);

  // เอา Content-Type ออก (browser จะตั้ง multipart/form-data + boundary ให้เอง)
  // แต่ยังคง Authorization header ไว้
  const baseHeaders = getHeaders() as Record<string, string>;
  const headers: Record<string, string> = {};
  if (baseHeaders.Authorization) headers.Authorization = baseHeaders.Authorization;

  const res = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    body: formData,
    credentials: 'include',
    headers,
  });

  if (!res.ok) {
    let msg = fallbackMessage;
    try {
      const body = await res.json();
      if (typeof body?.message === 'string' && body.message) msg = body.message;
      else if (typeof body?.error === 'string' && body.error) msg = body.error;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }

  const body = (await res.json()) as ApiResponse<T> | T;
  return unwrapRow(body);
};
