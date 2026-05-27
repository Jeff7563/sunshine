// RegionAPI: Shared module
// File: shared\fetch.ts
// Purpose: Common helper utilities for API communication and typed responses.

import { API_URL, getHeaders, parseError } from './config';
import { clearAuthSession } from './authSession';

export const requestJson = async <T>(
  endpoint: string,
  options: RequestInit,
  fallbackMessage: string
): Promise<T> => {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...getHeaders(),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    if (res.status === 401) {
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
