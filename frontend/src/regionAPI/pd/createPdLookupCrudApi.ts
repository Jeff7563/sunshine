import { requestJson } from '../shared';
import {
  type PdApiResponse,
  type PdLookupItem,
  unwrapPdRow,
  unwrapPdRows,
} from './pd_shared';

export interface PdLookupCrudMethodNames {
  list: string;
  create: string;
  update: string;
  delete: string;
}

export function createPdLookupCrudApi<
  TRecord extends PdLookupItem = PdLookupItem,
  TForm = PdLookupItem,
>(
  endpoint: string,
  resourceLabel: string,
  methodNames: PdLookupCrudMethodNames,
) {
  const fail = (action: string) => `Failed to ${action} ${resourceLabel}`;

  return {
    [methodNames.list]: async (): Promise<TRecord[]> => {
      const res = await requestJson<PdApiResponse<TRecord[]> | TRecord[]>(
        endpoint,
        { method: 'GET' },
        fail('fetch'),
      );
      return unwrapPdRows(res) as TRecord[];
    },
    [methodNames.create]: async (payload: TForm): Promise<TRecord> => {
      const res = await requestJson<PdApiResponse<TRecord> | TRecord>(
        endpoint,
        { method: 'POST', body: JSON.stringify(payload) },
        fail('create'),
      );
      const row = unwrapPdRow(res);
      if (!row) throw new Error(fail('create'));
      return row as TRecord;
    },
    [methodNames.update]: async (id: number, payload: TForm): Promise<TRecord> => {
      const res = await requestJson<PdApiResponse<TRecord> | TRecord>(
        `${endpoint}/${id}`,
        { method: 'PUT', body: JSON.stringify(payload) },
        fail('update'),
      );
      const row = unwrapPdRow(res);
      if (!row) throw new Error(fail('update'));
      return row as TRecord;
    },
    [methodNames.delete]: async (id: number): Promise<void> => {
      await requestJson<unknown>(
        `${endpoint}/${id}`,
        { method: 'DELETE' },
        fail('delete'),
      );
    },
  };
}
