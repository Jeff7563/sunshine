type AuthTokenResolver = () => string | null;

let authTokenResolver: AuthTokenResolver | null = null;

export const setAuthTokenResolver = (resolver: AuthTokenResolver | null): void => {
  authTokenResolver = resolver;
};

const resolveBackendURL = (): string => {
  const envURL = (import.meta as { env?: { VITE_BACKEND_URL?: string } }).env?.VITE_BACKEND_URL;
  if (!envURL) {
    throw new Error('Missing VITE_BACKEND_URL in frontend .env');
  }

  return String(envURL).replace(/\/$/, '');
};

export const API_URL = resolveBackendURL();

export const getHeaders = (): HeadersInit => {
  const token = authTokenResolver?.() ?? null;

  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const parseError = async (res: Response, fallbackMessage: string): Promise<string> => {
  try {
    const body = await res.json();
    if (typeof body?.error === 'string' && body.error.trim()) {
      return body.error;
    }
    if (typeof body?.message === 'string' && body.message.trim()) {
      return body.message;
    }
    if (Array.isArray(body?.errors) && body.errors.length > 0) {
      return body.errors
        .map((item: unknown) => (typeof item === 'string' ? item : ''))
        .filter(Boolean)
        .join(', ');
    }
  } catch {
    // Ignore JSON parse errors and use fallback message.
  }

  return fallbackMessage;
};
