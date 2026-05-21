import { API_URL, getHeaders, parseError } from './config';

export const requestJson = async <T>(
  endpoint: string,
  options: RequestInit,
  fallbackMessage: string
): Promise<T> => {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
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
