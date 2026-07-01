import { requestJson } from '../shared';
import { type ApiResponse, unwrapRow, unwrapRows } from '../og/shared';
import type { CrudApiMethodMap } from '../hooks/adaptCrudApi';

export function createCtmCrudApi<TBackend, TRecord, TForm>(
  endpoint: string,
  resourceLabel: string,
  methodNames: CrudApiMethodMap,
  toRecord: (item: TBackend) => TRecord,
) {
  const fail = (action: string) => `Failed to ${action} ${resourceLabel}`;

  return {
    [methodNames.getAll]: async (): Promise<TRecord[]> => {
      const res = await requestJson<ApiResponse<TBackend[]> | TBackend[]>(
        endpoint,
        { method: 'GET' },
        fail('fetch'),
      );
      return unwrapRows(res).map(toRecord);
    },
    [methodNames.create]: async (payload: TForm): Promise<TRecord> => {
      const res = await requestJson<ApiResponse<TBackend> | TBackend>(
        endpoint,
        { method: 'POST', body: JSON.stringify(payload) },
        fail('create'),
      );
      const row = unwrapRow(res);
      if (!row) throw new Error(fail('create'));
      return toRecord(row);
    },
    [methodNames.update]: async (id: number, payload: TForm): Promise<TRecord> => {
      const res = await requestJson<ApiResponse<TBackend> | TBackend>(
        `${endpoint}/${id}`,
        { method: 'PUT', body: JSON.stringify(payload) },
        fail('update'),
      );
      const row = unwrapRow(res);
      if (!row) throw new Error(fail('update'));
      return toRecord(row);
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
