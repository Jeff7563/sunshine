// RegionAPI: API layer
// File: ctm\ctm_marital_status\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { CtmMaritalStatusRecord, CtmMaritalStatusUpsertPayload } from './types';

interface BackendCtmMaritalStatus {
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
  company_os_id?: number | null;
  created_at?: string | null;
  created_by?: string | null;
  updated_at?: string | null;
  updated_by?: string | null;
}

const toCtmMaritalStatusRecord = (item: BackendCtmMaritalStatus): CtmMaritalStatusRecord => ({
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
  company_os_id: item.company_os_id,
  created_at: item.created_at,
  created_by: item.created_by,
  updated_at: item.updated_at,
  updated_by: item.updated_by,
});

export const ctmMaritalStatusAPI = {
  listMaritalStatuses: async (): Promise<CtmMaritalStatusRecord[]> => {
    const res = await requestJson<ApiResponse<BackendCtmMaritalStatus[]> | BackendCtmMaritalStatus[]>(
      '/api/ctm/customer-marital-statuses',
      { method: 'GET' },
      'Failed to fetch customer marital statuses'
    );
    return unwrapRows(res).map(toCtmMaritalStatusRecord);
  },

  createMaritalStatus: async (payload: CtmMaritalStatusUpsertPayload): Promise<CtmMaritalStatusRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmMaritalStatus> | BackendCtmMaritalStatus>(
      '/api/ctm/customer-marital-statuses',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer marital statuses'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmMaritalStatusRecord(row);
  },

  updateMaritalStatus: async (id: number, payload: CtmMaritalStatusUpsertPayload): Promise<CtmMaritalStatusRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmMaritalStatus> | BackendCtmMaritalStatus>(
      `/api/ctm/customer-marital-statuses/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer marital statuses'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmMaritalStatusRecord(row);
  },

  deleteMaritalStatus: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-marital-statuses/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer marital statuses'
    );
  },
};

