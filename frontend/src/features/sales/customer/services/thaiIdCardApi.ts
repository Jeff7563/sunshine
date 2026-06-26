import { normalizeThaiIdReaderPayload, thaiIdReaderRegionApi } from '@/regionAPI/th/thai_id_reader';

type TauriInvoke = <T>(command: string, args?: Record<string, unknown>) => Promise<T>;

export type ThaiReaderChannel = 'tauri' | 'http';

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

const clean = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  return String(value).trim();
};

const env = (name: string): string => clean((import.meta as any).env?.[name]);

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

const readViaTauriCommand = async (): Promise<ThaiIdCardPayload> => {
  const invoke = await getTauriInvoke();
  if (!invoke) {
    throw new Error('ไม่พบ Tauri runtime สำหรับคำสั่งอ่านบัตร');
  }

  const response = await invoke<unknown>('read_thai_id_card');
  const payload = normalizeThaiIdReaderPayload(response, 'tauri');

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

    const status = await thaiIdReaderRegionApi.checkHealth();

    return {
      channel: 'http',
      reachable: status.reachable,
      httpStatus: status.httpStatus,
      url: status.url,
      message: status.message,
    };
  },

  async readCard(): Promise<ThaiIdCardPayload> {
    const readMode = env('VITE_THAI_ID_READ_MODE').toLowerCase();
    const useTauriFirst = readMode === 'tauri' || readMode === 'tauri-first' || (!readMode && hasTauriRuntime());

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

    // This deployment uses local HTTP reader service (thai_id_scanner_v2), not legacy TDKW websocket agent.

    return await thaiIdReaderRegionApi.readCard();
  },
};

export default thaiIdCardApi;
