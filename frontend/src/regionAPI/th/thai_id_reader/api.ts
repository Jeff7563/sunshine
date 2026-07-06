import axios from 'axios';
import api from '@/middleware/http';
import type { ThaiIdReaderHealthStatus, ThaiIdReaderReadConfig, ThaiIdReaderCardPayload, ThaiIdReaderSource } from './types';

type ReaderHealthPayload = {
  reachable?: boolean;
  httpStatus?: number;
  http_status?: number;
  url?: string;
  message?: string;
};

const clean = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  return String(value).trim();
};

const env = (name: string): string => clean((import.meta as any).env?.[name]);

const uniqueNonEmpty = (items: string[]): string[] => {
  return Array.from(new Set(items.map((x) => x.trim()).filter(Boolean)));
};

const envBool = (name: string, fallback: boolean): boolean => {
  const v = env(name).toLowerCase();
  if (!v) return fallback;
  if (v === 'true' || v === '1' || v === 'yes' || v === 'on') return true;
  if (v === 'false' || v === '0' || v === 'no' || v === 'off') return false;
  return fallback;
};

const parseJsonEnv = (text: string): unknown => {
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

const toGregorianYear = (yearText: string): string => {
  const yearNum = Number(yearText);
  if (!Number.isFinite(yearNum)) return yearText;
  if (yearNum >= 2400) return String(yearNum - 543);
  return yearText;
};

const normalizeDate = (value: unknown): string => {
  const text = clean(value);
  if (!text) return '';

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    const [year, month, day] = text.split('-');
    return `${toGregorianYear(year || '')}-${month || ''}-${day || ''}`;
  }

  const m = text.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (!m) return text;

  const day = (m[1] ?? '').padStart(2, '0');
  const month = (m[2] ?? '').padStart(2, '0');
  const year = toGregorianYear(m[3] ?? '');
  return `${year}-${month}-${day}`;
};

const normalizeCompactDate = (text: string): string => {
  const v = clean(text);
  if (!v) return '';
  if (/^\d{8}$/.test(v)) {
    const year = toGregorianYear(v.slice(0, 4));
    return `${year}-${v.slice(4, 6)}-${v.slice(6, 8)}`;
  }
  return normalizeDate(v);
};

const parseName = (fullName: string): { firstName: string; lastName: string } => {
  const chunks = fullName.split(/\s+/).filter(Boolean);
  if (chunks.length === 0) return { firstName: '', lastName: '' };
  if (chunks.length === 1) return { firstName: chunks[0] ?? '', lastName: '' };
  return { firstName: chunks[0] ?? '', lastName: chunks.slice(1).join(' ') };
};

const parseThaiHashName = (value: string): { prefix: string; firstName: string; lastName: string; fullName: string } => {
  const normalized = clean(value);
  if (!normalized) {
    return { prefix: '', firstName: '', lastName: '', fullName: '' };
  }

  const parts = normalized
    .split('#')
    .map((x) => x.trim())
    .filter(Boolean);

  if (parts.length > 1) {
    const prefix = parts[0] ?? '';
    const firstName = parts[1] ?? '';
    const lastName = parts[3] ?? parts[2] ?? '';
    const fullName = [prefix, firstName, lastName].filter(Boolean).join(' ').trim();
    return { prefix, firstName, lastName, fullName };
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const knownPrefixes = new Set(['นาย', 'นาง', 'นางสาว', 'เด็กชาย', 'เด็กหญิง', 'คุณ', 'ดร.', 'ดร']);
  const hasPrefix = tokens.length >= 2 && knownPrefixes.has(tokens[0] ?? '');

  const prefix = hasPrefix ? (tokens[0] ?? '') : '';
  const nameTokens = hasPrefix ? tokens.slice(1) : tokens;
  const firstName = nameTokens[0] ?? '';
  const lastName = nameTokens.slice(1).join(' ');
  const fullName = [prefix, firstName, lastName].filter(Boolean).join(' ').trim();
  return { prefix, firstName, lastName, fullName };
};

export const normalizeThaiIdReaderPayload = (input: unknown, source: ThaiIdReaderSource): ThaiIdReaderCardPayload => {
  const raw = (input ?? {}) as Record<string, unknown>;
  const nestedCard = ((raw.card ?? raw.data) && typeof (raw.card ?? raw.data) === 'object')
    ? ((raw.card ?? raw.data) as Record<string, unknown>)
    : null;
  const payload = (nestedCard ?? raw) as Record<string, unknown>;

  const hashName = parseThaiHashName(clean(payload.th_name));
  const photoBase64 = clean(
    (raw as any).photoBase64
      ?? (raw as any).photo_base64
      ?? (raw as any).data_base64
      ?? (payload as any).photoBase64
      ?? (payload as any).photo_base64
      ?? (payload as any).data_base64,
  );

  const idCard = clean(payload.citizenId ?? payload.citizen_id ?? payload.pid ?? payload.idCard ?? payload.id_card ?? payload.cid);
  const prefix = clean(payload.prefix ?? payload.title ?? payload.prename ?? payload.namePrefix) || hashName.prefix;
  const firstName = clean(payload.firstName ?? payload.first_name ?? payload.firstname ?? payload.givenName) || hashName.firstName;
  const lastName = clean(payload.lastName ?? payload.last_name ?? payload.lastname ?? payload.familyName) || hashName.lastName;
  const fullName = clean(payload.fullName ?? payload.full_name ?? payload.name) || hashName.fullName;
  const fallbackName = parseName(fullName);

  return {
    idCard,
    prefix,
    firstName: firstName || fallbackName.firstName,
    lastName: lastName || fallbackName.lastName,
    fullName,
    birthDate: normalizeCompactDate(clean(payload.birthDate ?? payload.birth_date ?? payload.dob)),
    gender: clean(payload.gender ?? payload.sex),
    address: clean(payload.address ?? payload.fullAddress ?? payload.currentAddress),
    issuer: clean(payload.issuer ?? payload.issuedBy ?? payload.cardIssuedBy),
    issuedDate: normalizeCompactDate(clean(payload.issuedDate ?? payload.issue_date ?? payload.cardIssuedDate)),
    expiryDate: normalizeCompactDate(
      clean(payload.expiryDate ?? payload.expiry_date ?? payload.expire_date ?? payload.cardExpiryDate),
    ),
    photoBase64,
    source,
    raw: input,
  };
};

const request = async <T>(endpoint: string, method: 'GET' | 'POST', body?: unknown): Promise<T> => {
  const isAbsolute = /^https?:\/\//i.test(endpoint);
  const client = isAbsolute || endpoint.startsWith('/') ? axios : api;

  const response = await client.request<T>({
    url: endpoint,
    method,
    data: method === 'POST' ? body : undefined,
    timeout: method === 'GET' ? 5000 : 9000,
    headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
  });

  return response.data;
};

export const thaiIdReaderRegionApi = {
  endpointCandidates(): string[] {
    const byEnvPath = env('VITE_THAI_ID_CARD_READ_PATH');
    const byEnvUrl = env('VITE_THAI_ID_CARD_READ_URL');
    const byEnvUrls = env('VITE_THAI_ID_CARD_READ_URLS');
    const localDefaultUrl = 'http://127.0.0.1:18080/api/thai-id/read-card';
    const allowBackendFallback = envBool('VITE_THAI_ID_ALLOW_BACKEND_FALLBACK', false);
    const strictHttp = envBool('VITE_THAI_ID_STRICT_HTTP', false);
    const envUrls = byEnvUrls ? byEnvUrls.split(',').map((x) => x.trim()).filter(Boolean) : [];

    const localFallback = [
      '/thai-id-local/read-card',
      '/thai-id-local/api/read-card',
      '/thai-id-local/thai-id/read',
    ];

    const backendFallback = [
      '/api/thai-id/read-card',
      '/api/integration/thai-id-card/read',
      '/api/thai-id-card/read',
      '/api/card-reader/thai-id/read',
      '/api/hardware/thai-id-card/read',
    ];

    const first = uniqueNonEmpty([byEnvUrl, ...envUrls, byEnvPath, localDefaultUrl]);
    if (strictHttp) {
      return first;
    }

    return allowBackendFallback
      ? uniqueNonEmpty([...first, ...localFallback, ...backendFallback])
      : uniqueNonEmpty([...first, ...localFallback]);
  },

  healthEndpointCandidates(): string[] {
    const byEnvHealthUrl = env('VITE_THAI_ID_HEALTH_URL');
    const localDefaultHealthUrl = 'http://127.0.0.1:18080/api/thai-id/health';
    const derived = this.endpointCandidates().flatMap((endpoint) => {
      const normalized = endpoint.trim();
      if (!normalized) return [];

      if (/\/api\/thai-id\/read-card$/i.test(normalized)) {
        return [normalized.replace(/\/api\/thai-id\/read-card$/i, '/api/thai-id/health')];
      }

      if (/\/read-card$/i.test(normalized)) {
        return [normalized.replace(/\/read-card$/i, '/health')];
      }

      return [];
    });

    return uniqueNonEmpty([
      byEnvHealthUrl,
      localDefaultHealthUrl,
      ...derived,
      '/thai-id-local/api/thai-id/health',
      '/thai-id-local/health',
      '/api/thai-id/health',
    ]);
  },

  resolveReadConfig(): ThaiIdReaderReadConfig {
    const envMethod = env('VITE_THAI_ID_CARD_READ_METHOD').toUpperCase();
    return {
      method: envMethod === 'POST' ? 'POST' : 'GET',
      body: parseJsonEnv(env('VITE_THAI_ID_CARD_READ_BODY')),
    };
  },

  async readCardRaw(): Promise<unknown> {
    const { method, body } = this.resolveReadConfig();
    let lastError: unknown = null;
    const failedAttempts: string[] = [];

    for (const endpoint of this.endpointCandidates()) {
      try {
        return await request<unknown>(endpoint, method, body);
      } catch (error) {
        lastError = error;
        const msg = error instanceof Error ? error.message : String(error);
        failedAttempts.push(`${endpoint} -> ${msg}`);
      }
    }

    const reason = lastError instanceof Error ? lastError.message : 'Card reader API unavailable';
    const detail = failedAttempts.slice(0, 3).join(' | ');
    throw new Error(`อ่านข้อมูลบัตรไม่สำเร็จ: ${reason}${detail ? ` (${detail})` : ''}`);
  },

  async readCard(): Promise<ThaiIdReaderCardPayload> {
    const response = await this.readCardRaw();
    const payload = (response as any)?.data ?? (response as any)?.result ?? response;
    return normalizeThaiIdReaderPayload(payload, 'http');
  },

  async checkHealth(): Promise<ThaiIdReaderHealthStatus> {
    let lastMessage = 'ไม่สามารถเชื่อมต่อ reader service ได้';

    for (const endpoint of this.healthEndpointCandidates()) {
      try {
        const result = await request<unknown>(endpoint, 'GET');
        const body = ((result as { data?: ReaderHealthPayload })?.data ?? result) as ReaderHealthPayload;
        const reachable = typeof body?.reachable === 'boolean' ? body.reachable : true;

        return {
          reachable,
          httpStatus: body?.httpStatus ?? body?.http_status ?? (reachable ? 200 : undefined),
          url: clean(body?.url) || endpoint,
          message: clean(body?.message) || (reachable ? 'reader service พร้อมใช้งาน' : 'reader service ยังไม่พร้อม'),
        };
      } catch (error) {
        lastMessage = error instanceof Error ? error.message : String(error);
      }
    }

    return {
      reachable: false,
      url: this.healthEndpointCandidates()[0],
      message: `ตรวจสถานะไม่สำเร็จ: ${lastMessage}`,
    };
  },
};
