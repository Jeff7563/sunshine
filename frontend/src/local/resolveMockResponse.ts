import { localApiOverrides } from './overrides';

const normalizePath = (url: string): string => {
  const raw = url.startsWith('http') ? new URL(url, window.location.origin).pathname : url;
  return raw.split('?')[0] ?? raw;
};

const parseBody = (body: unknown): unknown => {
  if (typeof body === 'string' && body.trim()) {
    try {
      return JSON.parse(body);
    } catch {
      return body;
    }
  }
  return body;
};

const defaultGetResponse = (path: string): unknown => {
  if (path.endsWith('/matrix') || path.includes('permissions')) {
    return { data: { role_permissions: [], actions: [], resources: [] } };
  }
  if (path.includes('/health') || path.includes('/status')) {
    return { data: { status: 'ok' } };
  }
  return { data: [] };
};

const defaultWriteResponse = (method: string, body: unknown): unknown => {
  if (method === 'delete') {
    return { data: null };
  }
  const parsed = parseBody(body);
  return { data: parsed ?? {} };
};

/**
 * คืนค่า mock response ตาม URL/method
 * ถ้ามี override ใน local/overrides.ts จะใช้ก่อน
 */
export const resolveMockResponse = (url: string, method: string, body?: unknown): unknown => {
  const path = normalizePath(url);
  const override = localApiOverrides[path];
  if (override !== undefined) {
    return override;
  }

  const verb = method.toLowerCase();
  if (verb === 'get' || verb === 'head') {
    return defaultGetResponse(path);
  }
  return defaultWriteResponse(verb, body);
};

export const isInterceptableRequest = (url: string): boolean => {
  const path = normalizePath(url);
  if (path.startsWith('/@') || path.startsWith('/src/') || path.startsWith('/node_modules/')) {
    return false;
  }
  if (/\.(js|css|png|jpe?g|gif|svg|ico|woff2?|map|webp)(\?|$)/i.test(path)) {
    return false;
  }
  return (
    path.startsWith('/api')
    || path.startsWith('/intra-api')
    || path.startsWith('/thai-id-local')
    || path.startsWith('/stock/')
    || path.startsWith('/setup-')
  );
};
