import { DocContractStatusTypeUpsertUpsertPayload } from '@/regionAPI/doc/doc_contract_status_types/types';
import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { DocContractStatusTypeRecord, DocContractStatusTypeUpsertUpsertPayload } from './types';

interface BackendItem {
  id: number;
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}

const toRecord = (item: BackendItem): DocContractStatusTypeRecord => ({
  id: item.id,
  code: item.code,
  name: item.name,
  remark: item.remark || '',
  is_active: item.is_active,
});

export const docContractStatusTypeAPI = {
  list: async (): Promise<DocContractStatusTypeRecord[]> => {
    const res = await requestJson<ApiResponse<BackendItem[]> | BackendItem[]>(
      '/api/doc/contract-status-types',
      { method: 'GET' },
      'Failed to fetch doc contract status types'
    );
    return unwrapRows(res).map(toRecord);
  },

  create: async (payload: DocContractStatusTypeUpsertUpsertPayload): Promise<DocContractStatusTypeRecord> => {
    const res = await requestJson<ApiResponse<BackendItem> | BackendItem>(
      '/api/doc/contract-status-types',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create doc contract status type'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toRecord(row);
  },

  update: async (id: number, payload: DocContractStatusTypeUpsertUpsertPayload): Promise<DocContractStatusTypeRecord> => {
    const res = await requestJson<ApiResponse<BackendItem> | BackendItem>(
      `/api/doc/contract-status-types/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update doc contract status type'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toRecord(row);
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/doc/contract-status-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete doc contract status type'
    );
  },
};
