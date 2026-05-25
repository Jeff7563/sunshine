// RegionAPI: API layer
// File: ctm\ctm_doc_contract_status_type\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { CtmDocContractStatusTypeRecord, CtmDocContractStatusTypeUpsertPayload } from './types';

interface BackendCtmDocContractStatusType {
  id: number;
  code: string;
  name: string;
  score?: number;
  remark?: string;
  is_active?: boolean;
  min_age?: number;
  max_age?: number;
  min_income?: number;
  max_income?: number;
}

const toCtmDocContractStatusTypeRecord = (item: BackendCtmDocContractStatusType): CtmDocContractStatusTypeRecord => ({
  id: item.id,
  code: item.code,
  name: item.name,
  score: item.score,
  remark: item.remark || '',
  is_active: item.is_active,
  min_age: item.min_age,
  max_age: item.max_age,
  min_income: item.min_income,
  max_income: item.max_income,
});

export const ctmDocContractStatusTypeAPI = {
  listDocContractStatusTypes: async (): Promise<CtmDocContractStatusTypeRecord[]> => {
    const res = await requestJson<ApiResponse<BackendCtmDocContractStatusType[]> | BackendCtmDocContractStatusType[]>(
      '/api/ctm/customer-doc-contract-status-types',
      { method: 'GET' },
      'Failed to fetch customer doc contract status types'
    );
    return unwrapRows(res).map(toCtmDocContractStatusTypeRecord);
  },

  createDocContractStatusType: async (payload: CtmDocContractStatusTypeUpsertPayload): Promise<CtmDocContractStatusTypeRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmDocContractStatusType> | BackendCtmDocContractStatusType>(
      '/api/ctm/customer-doc-contract-status-types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer doc contract status types'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmDocContractStatusTypeRecord(row);
  },

  updateDocContractStatusType: async (id: number, payload: CtmDocContractStatusTypeUpsertPayload): Promise<CtmDocContractStatusTypeRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmDocContractStatusType> | BackendCtmDocContractStatusType>(
      `/api/ctm/customer-doc-contract-status-types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer doc contract status types'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmDocContractStatusTypeRecord(row);
  },

  deleteDocContractStatusType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-doc-contract-status-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer doc contract status types'
    );
  },
};

