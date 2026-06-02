import api from '@/services/api';
import axios from 'axios';

type TauriInvoke = <T>(command: string, args?: Record<string, unknown>) => Promise<T>;

export type ThaiReaderChannel = 'tauri' | 'websocket' | 'http';

export interface ThaiIdCardPayload {
  idCard: string;
  prefix: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: string;
  gender: string;
  address: string;
  issuer: string;
  issuedDate: string;
  expiryDate: string;
  photoBase64?: string;
  source: ThaiReaderChannel;
  raw: unknown;
}

export interface ThaiReaderServiceStatus {
  channel: ThaiReaderChannel;
  reachable: boolean;
  httpStatus?: number;
  url?: string;
  message: string;
}

interface ReaderHealthPayload {
  reachable?: boolean;
  httpStatus?: number;
  http_status?: number;
  url?: string;
  message?: string;
}

type TdkwMessage = {
  Message?: string;
  Status?: number;
  ReaderList?: string[];
  ReaderName?: string;
  ID_Number?: string;
  ID_Text?: string;
  ID_AText?: string;
  ID_Photo?: string;
};

const TDKW_STATUS_TEXT: Record<number, string> = {
  0: 'สำเร็จ',
  [-1]: 'Internal error',
  [-2]: 'Invalid license',
  [-3]: 'Reader not found',
  [-4]: 'Connection error',
  [-5]: 'Get photo error',
  [-6]: 'Get data error',
  [-7]: 'Invalid card',
  [-8]: 'Unknown card version',
  [-9]: 'Disconnection error',
  [-10]: 'Init error',
  [-11]: 'Supported reader not found',
  [-16]: 'Card absent',
  [-1004]: 'Reader not ready',
};

const tdkwStatusMessage = (status: number): string => {
  const base = TDKW_STATUS_TEXT[status] || `Unknown error (${status})`;
  if (status === -2) {
    return `${base}: สิทธิ์การใช้งานเครื่องอ่านบัตรไม่ถูกต้องหรือหมดอายุ กรุณาติดต่อผู้ดูแลระบบ`;
  }
  return `${base}`;
};

const clean = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  return String(value).trim();
};

const env = (name: string): string => clean((import.meta as any).env?.[name]);

const uniqueNonEmpty = (items: string[]): string[] => {
  return Array.from(new Set(items.map((x) => x.trim()).filter(Boolean)));
};

const isReaderBusinessError = (reason: string): boolean => {
  return /Status\s*-\d+/i.test(reason) || /อ่านบัตรไม่สำเร็จ/.test(reason);
};

const hasTauriRuntime = (): boolean => {
  if (typeof window === 'undefined') return false;
  return typeof (window as Window & { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__ !== 'undefined';
};

const getTauriInvoke = async (): Promise<TauriInvoke | null> => {
  if (!hasTauriRuntime()) return null;

  try {
    const runtimeImport = new Function('specifier', 'return import(specifier)') as (
      specifier: string,
    ) => Promise<{ invoke: TauriInvoke }>;
    const tauriCore = await runtimeImport('@tauri-apps/api/core');
    return tauriCore.invoke as TauriInvoke;
  } catch {
    return null;
  }
};

const envBool = (name: string, fallback: boolean): boolean => {
  const v = env(name).toLowerCase();
  if (!v) return fallback;
  if (v === 'true' || v === '1' || v === 'yes' || v === 'on') return true;
  if (v === 'false' || v === '0' || v === 'no' || v === 'off') return false;
  return fallback;
};

const toGregorianYear = (yearText: string): string => {
  const yearNum = Number(yearText);
  if (!Number.isFinite(yearNum)) return yearText;
  // Thai ID cards may provide Buddhist Era year (e.g. 2569). Convert to Gregorian.
  if (yearNum >= 2400) return String(yearNum - 543);
  return yearText;
};

const normalizeDate = (value: unknown): string => {
  const text = clean(value);
  if (!text) return '';

  // Keep date values that are already ISO-like.
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    const [year, month, day] = text.split('-');
    return `${toGregorianYear(year || '')}-${month || ''}-${day || ''}`;
  }

  // Support dd/mm/yyyy or dd-mm-yyyy.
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
  if (/^\d{4}\d{2}\d{2}$/.test(v)) {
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

const normalizePayload = (input: unknown, source: ThaiReaderChannel): ThaiIdCardPayload => {
  const raw = (input ?? {}) as Record<string, unknown>;
  const nestedCard = ((raw.card ?? raw.data) && typeof (raw.card ?? raw.data) === 'object')
    ? ((raw.card ?? raw.data) as Record<string, unknown>)
    : null;
  const payload = (nestedCard ?? raw) as Record<string, unknown>;

  const hashName = parseThaiHashName(clean(payload.th_name));
  const photoBase64 = clean((raw as any).data_base64 ?? (payload as any).data_base64);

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

const normalizeFromTdkwMessage = (msg: TdkwMessage): ThaiIdCardPayload => {
  const text = clean(msg.ID_AText || msg.ID_Text);
  const parts = text ? text.split('#') : [];

  const idCard = clean(msg.ID_Number || parts[0]);
  const prefix = clean(parts[1]);
  const firstName = clean(parts[2]);
  const lastName = clean(parts[4] || parts[3]);
  const fullName = [prefix, firstName, lastName].filter(Boolean).join(' ').trim();

  const genderCode = clean(parts[17]);
  const gender = genderCode === '1' ? 'Male' : genderCode === '2' ? 'Female' : genderCode;

  const addr = [
    parts[9],
    parts[10],
    parts[11],
    parts[12],
    parts[13],
    parts[14],
    parts[15],
    parts[16],
  ].map(clean).filter(Boolean).join(' ');

  return {
    idCard,
    prefix,
    firstName,
    lastName,
    fullName,
    birthDate: normalizeCompactDate(parts[18] || ''),
    gender,
    address: addr,
    issuer: '',
    issuedDate: normalizeCompactDate(parts[20] || ''),
    expiryDate: normalizeCompactDate(parts[21] || ''),
    source: 'websocket',
    raw: msg,
  };
};

const wsUrlCandidates = (): string[] => {
  const fromEnv = env('VITE_THAI_ID_WS_URL');
  const defaults = ['ws://127.0.0.1:14820/TDKWAgent', 'ws://localhost:14820/TDKWAgent'];
  const list = fromEnv ? [fromEnv, ...defaults] : defaults;
  return uniqueNonEmpty(list);
};

const readViaTdkwWebSocket = async (): Promise<ThaiIdCardPayload> => {
  const readIDNumber = envBool('VITE_THAI_ID_WS_READ_ID_NUMBER', true);
  const readIDText = envBool('VITE_THAI_ID_WS_READ_ID_TEXT', true);
  const readIDAText = envBool('VITE_THAI_ID_WS_READ_ID_ATEXT', false);
  const readIDPhoto = envBool('VITE_THAI_ID_WS_READ_ID_PHOTO', false);

  const errors: string[] = [];

  for (const wsUrl of wsUrlCandidates()) {
    try {
      return await new Promise<ThaiIdCardPayload>((resolve, reject) => {
    let settled = false;
    let selectedReader = '';
    let retriedWithMinimalRead = false;
    let requestedLicenseUpdate = false;
    let retriedAfterLicenseUpdate = false;
    let retriedAfterConnectionError = false;
    let cardPresentKnown: boolean | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const ws = new WebSocket(wsUrl);

    const finish = (ok: boolean, value?: ThaiIdCardPayload, err?: string) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      try { ws.close(); } catch {}
      if (ok && value) resolve(value);
      else reject(new Error(err || 'WebSocket reader failed'));
    };

    timer = setTimeout(() => {
      finish(false, undefined, 'หมดเวลาในการอ่านบัตรจาก TDKW Agent');
    }, 12000);

    ws.onopen = () => {
      ws.send(JSON.stringify({ Command: 'GetReaderList' }));
    };

    const sendReadCommand = (opts: {
      idNumberRead: boolean;
      idTextRead: boolean;
      idATextRead: boolean;
      idPhotoRead: boolean;
    }) => {
      ws.send(
        JSON.stringify({
          Command: 'ReadIDCard',
          IDNumberRead: opts.idNumberRead,
          IDTextRead: opts.idTextRead,
          IDATextRead: opts.idATextRead,
          IDPhotoRead: opts.idPhotoRead,
        }),
      );
    };

    ws.onerror = () => {
      finish(false, undefined, 'เชื่อมต่อ TDKW Agent ไม่สำเร็จ');
    };

    ws.onmessage = (event) => {
      let msg: TdkwMessage;
      try {
        msg = JSON.parse(String(event.data)) as TdkwMessage;
      } catch {
        return;
      }

      const message = clean(msg.Message);
      const status = typeof msg.Status === 'number' ? msg.Status : -9999;

      if (message === 'GetReaderListR') {
        const list = Array.isArray(msg.ReaderList) ? msg.ReaderList.filter(Boolean) : [];
        if (status > 0 && list.length > 0) {
          selectedReader = list[0] ?? '';
          ws.send(JSON.stringify({ Command: 'SelectReader', ReaderName: selectedReader }));
        } else {
          finish(false, undefined, 'ไม่พบเครื่องอ่านบัตรใน TDKW Agent');
        }
        return;
      }

      if (message === 'CardStatusChangeE') {
        if (status === 1) cardPresentKnown = true;
        else if (status === -16) cardPresentKnown = false;
        return;
      }

      if (message === 'SelectReaderR') {
        if (status > 0) {
          setTimeout(() => {
            sendReadCommand({
              idNumberRead: readIDNumber,
              idTextRead: readIDText,
              idATextRead: readIDAText,
              idPhotoRead: readIDPhoto,
            });
          }, 250);
        } else {
          finish(false, undefined, `เลือกเครื่องอ่านไม่สำเร็จ (${selectedReader || '-'})`);
        }
        return;
      }

      if (message === 'UpdateLicenseFileR') {
        if (!requestedLicenseUpdate) return;

        // 0-3 means updated successfully, 100-103 means already latest (per SDK sample).
        if ((status >= 0 && status < 4) || (status >= 100 && status < 104)) {
          retriedAfterLicenseUpdate = true;
          sendReadCommand({
            idNumberRead: true,
            idTextRead: false,
            idATextRead: false,
            idPhotoRead: false,
          });
          return;
        }

        finish(
          false,
          undefined,
          `ไลเซนส์ไม่พร้อมใช้งานและอัปเดตอัตโนมัติไม่สำเร็จ (UpdateLicenseFileR: ${status})`,
        );
        return;
      }

      if (message === 'ReadIDCardR' || message === 'AutoReadIDCardE') {
        if (status === 0) {
          const card = normalizeFromTdkwMessage(msg);
          if (!card.idCard) {
            finish(false, undefined, 'อ่านบัตรสำเร็จแต่ไม่พบเลขบัตรในผลลัพธ์');
            return;
          }
          finish(true, card);
        } else {
          const hasNonMinimalRead = readIDText || readIDAText || readIDPhoto;
          if (status === -2 && hasNonMinimalRead && !retriedWithMinimalRead) {
            retriedWithMinimalRead = true;
            sendReadCommand({
              idNumberRead: true,
              idTextRead: false,
              idATextRead: false,
              idPhotoRead: false,
            });
            return;
          }

          if (status === -2 && !requestedLicenseUpdate && !retriedAfterLicenseUpdate) {
            requestedLicenseUpdate = true;
            ws.send(JSON.stringify({ Command: 'UpdateLicenseFile' }));
            return;
          }

          if (status === -4) {
            if (cardPresentKnown === false) {
              finish(false, undefined, 'อ่านบัตรไม่สำเร็จ: ไม่พบบัตรในเครื่องอ่าน (Card absent)');
              return;
            }

            if (!retriedAfterConnectionError) {
              retriedAfterConnectionError = true;
              ws.send(JSON.stringify({ Command: 'GetReaderList' }));
              return;
            }
          }

          finish(
            false,
            undefined,
            `อ่านบัตรไม่สำเร็จ (Status ${status}: ${tdkwStatusMessage(status)})` +
              (status === -2
                ? ''
                : status === -4
                  ? ' ตรวจว่าการ์ดเสียบแน่น, reader เห็นสถานะ Present และอย่าย้ายการ์ดระหว่างอ่าน'
                : ''),
          );
        }
      }
    };
      });
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e);
      // If we already reached Agent and got a business/status error,
      // do not retry other WS URLs to avoid duplicate noisy messages.
      if (isReaderBusinessError(reason)) {
        throw new Error(reason);
      }
      errors.push(`${wsUrl} -> ${reason}`);
    }
  }

  throw new Error(`เชื่อมต่อ TDKW Agent ไม่สำเร็จ (${errors.join(' | ')})`);
};

const parseJsonEnv = (text: string): unknown => {
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

const requestCardRead = async (endpoint: string, method: 'GET' | 'POST', body?: unknown): Promise<unknown> => {
  const isAbsolute = /^https?:\/\//i.test(endpoint);

  // Relative paths should hit current origin (Vite dev server) so proxy rules apply.
  const client = isAbsolute || endpoint.startsWith('/') ? axios : api;

  const response = await client.request({
    url: endpoint,
    method,
    data: method === 'POST' ? body : undefined,
    timeout: 9000,
    headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
  });

  return response?.data;
};

const endpointCandidates = (): string[] => {
  const byEnvPath = env('VITE_THAI_ID_CARD_READ_PATH');
  const byEnvUrl = env('VITE_THAI_ID_CARD_READ_URL');
  const byEnvUrls = env('VITE_THAI_ID_CARD_READ_URLS');
  const allowBackendFallback = envBool('VITE_THAI_ID_ALLOW_BACKEND_FALLBACK', false);
  const strictHttp = envBool('VITE_THAI_ID_STRICT_HTTP', false);
  const envUrls = byEnvUrls
    ? byEnvUrls.split(',').map((x) => x.trim()).filter(Boolean)
    : [];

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

  const first = uniqueNonEmpty([byEnvUrl, ...envUrls, byEnvPath]);
  if (strictHttp) {
    return first;
  }

  return allowBackendFallback
    ? uniqueNonEmpty([...first, ...localFallback, ...backendFallback])
    : uniqueNonEmpty([...first, ...localFallback]);
};

const healthEndpointCandidates = (): string[] => {
  const byEnvHealthUrl = env('VITE_THAI_ID_HEALTH_URL');
  const derived = endpointCandidates().flatMap((endpoint) => {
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
    ...derived,
    '/thai-id-local/api/thai-id/health',
    '/thai-id-local/health',
    '/api/thai-id/health',
  ]);
};

const requestReaderHealth = async (endpoint: string): Promise<{ status: number; data: unknown }> => {
  const isAbsolute = /^https?:\/\//i.test(endpoint);
  const client = isAbsolute || endpoint.startsWith('/') ? axios : api;

  const response = await client.request({
    url: endpoint,
    method: 'GET',
    timeout: 5000,
  });

  return {
    status: response.status,
    data: response.data,
  };
};

const readViaTauriCommand = async (): Promise<ThaiIdCardPayload> => {
  const invoke = await getTauriInvoke();
  if (!invoke) {
    throw new Error('ไม่พบ Tauri runtime สำหรับคำสั่งอ่านบัตร');
  }

  const response = await invoke<unknown>('read_thai_id_card');
  const payload = normalizePayload(response, 'tauri');

  if (!payload.idCard) {
    throw new Error('อ่านบัตรผ่าน Tauri สำเร็จแต่ไม่พบเลขบัตร');
  }

  return payload;
};

export const thaiIdCardApi = {
  async checkReaderService(): Promise<ThaiReaderServiceStatus> {
    const invoke = await getTauriInvoke();

    const readMode = env('VITE_THAI_ID_READ_MODE').toLowerCase();
    const useTauriOnly = readMode === 'tauri';
    const useTauriFirst = useTauriOnly || readMode === 'tauri-first' || (!readMode && hasTauriRuntime());

    if (invoke && useTauriFirst) {
      try {
        const status = await invoke<{
          url: string;
          reachable: boolean;
          httpStatus?: number;
          message: string;
        }>('check_reader_service');

        return {
          channel: 'tauri',
          reachable: Boolean(status?.reachable),
          httpStatus: status?.httpStatus,
          url: status?.url,
          message: clean(status?.message) || 'ไม่ทราบสถานะ service',
        };
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        if (useTauriOnly) {
          return {
            channel: 'tauri',
            reachable: false,
            message: `ตรวจสถานะไม่สำเร็จ: ${reason}`,
          };
        }
      }
    }

    let lastMessage = 'ไม่สามารถเชื่อมต่อ reader service ได้';

    for (const endpoint of healthEndpointCandidates()) {
      try {
        const result = await requestReaderHealth(endpoint);
        const body = ((result.data as { data?: ReaderHealthPayload })?.data ?? result.data) as ReaderHealthPayload;
        const reachable = typeof body?.reachable === 'boolean'
          ? body.reachable
          : result.status >= 200 && result.status < 300;

        return {
          channel: 'http',
          reachable,
          httpStatus: body?.httpStatus ?? body?.http_status ?? result.status,
          url: clean(body?.url) || endpoint,
          message: clean(body?.message) || (reachable ? 'reader service พร้อมใช้งาน' : 'reader service ยังไม่พร้อม'),
        };
      } catch (error) {
        lastMessage = error instanceof Error ? error.message : String(error);
      }
    }

    return {
      channel: 'http',
      reachable: false,
      url: healthEndpointCandidates()[0],
      message: `ตรวจสถานะไม่สำเร็จ: ${lastMessage}`,
    };
  },

  async readCard(): Promise<ThaiIdCardPayload> {
    const readMode = env('VITE_THAI_ID_READ_MODE').toLowerCase();
    const strictHttp = envBool('VITE_THAI_ID_STRICT_HTTP', false);
    const forceHttpOnly = readMode === 'http' || strictHttp;
    const useTauriFirst = readMode === 'tauri' || readMode === 'tauri-first' || (!readMode && hasTauriRuntime());
    const explicitHttpConfigured = Boolean(
      env('VITE_THAI_ID_CARD_READ_URL') ||
      env('VITE_THAI_ID_CARD_READ_URLS') ||
      env('VITE_THAI_ID_CARD_READ_PATH') ||
      env('VITE_THAI_ID_LOCAL_PROXY_URL'),
    );

    if (useTauriFirst) {
      try {
        return await readViaTauriCommand();
      } catch (tauriError) {
        const reason = tauriError instanceof Error ? tauriError.message : String(tauriError);
        if (readMode === 'tauri') {
          throw new Error(`อ่านบัตรผ่าน Tauri ไม่สำเร็จ: ${reason}`);
        }
      }
    }

    const preferWs = !forceHttpOnly && envBool('VITE_THAI_ID_USE_WS', !explicitHttpConfigured);
    const allowHttpFallbackWhenWsFails = envBool(
      'VITE_THAI_ID_ALLOW_HTTP_FALLBACK_WHEN_WS_FAILS',
      explicitHttpConfigured,
    );

    if (preferWs) {
      try {
        return await readViaTdkwWebSocket();
      } catch (wsError) {
        const wsReason = wsError instanceof Error ? wsError.message : String(wsError);

        // Keep known agent status errors concise and avoid unrelated HTTP fallback hints.
        if (isReaderBusinessError(wsReason)) {
          throw new Error(`อ่านบัตรผ่าน WebSocket ไม่สำเร็จ: ${wsReason}`);
        }

        if (!allowHttpFallbackWhenWsFails) {
          throw new Error(
            `อ่านบัตรผ่าน WebSocket ไม่สำเร็จ: ${wsReason}. ` +
            'ระบบหยุด fallback ไป HTTP เพื่อลด 501 loop (เปิด fallback ได้ด้วย VITE_THAI_ID_ALLOW_HTTP_FALLBACK_WHEN_WS_FAILS=true)',
          );
        }
      }
    }

    const envMethod = env('VITE_THAI_ID_CARD_READ_METHOD').toUpperCase();
    const method: 'GET' | 'POST' = envMethod === 'POST' ? 'POST' : 'GET';
    const body = parseJsonEnv(env('VITE_THAI_ID_CARD_READ_BODY'));

    let lastError: unknown = null;
    const failedAttempts: string[] = [];

    for (const endpoint of endpointCandidates()) {
      try {
        const response = await requestCardRead(endpoint, method, body);
        const payload = (response as any)?.data ?? (response as any)?.result ?? response;
        return normalizePayload(payload, 'http');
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
};

export default thaiIdCardApi;