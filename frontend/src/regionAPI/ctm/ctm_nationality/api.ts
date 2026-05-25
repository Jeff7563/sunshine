// RegionAPI: API layer
// File: ctm\ctm_nationality\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { CtmNationalityRecord, CtmNationalityUpsertPayload } from './types';

interface BackendCtmNationality {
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

const toCtmNationalityRecord = (item: BackendCtmNationality): CtmNationalityRecord => ({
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

export const ctmNationalityAPI = {
  listNationalities: async (): Promise<CtmNationalityRecord[]> => {
    const res = await requestJson<ApiResponse<BackendCtmNationality[]> | BackendCtmNationality[]>(
      '/api/ctm/customer-nationalities',
      { method: 'GET' },
      'Failed to fetch customer nationalities'
    );
    return unwrapRows(res).map(toCtmNationalityRecord);
  },

  createNationality: async (payload: CtmNationalityUpsertPayload): Promise<CtmNationalityRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmNationality> | BackendCtmNationality>(
      '/api/ctm/customer-nationalities',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer nationalities'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmNationalityRecord(row);
  },

  updateNationality: async (id: number, payload: CtmNationalityUpsertPayload): Promise<CtmNationalityRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmNationality> | BackendCtmNationality>(
      `/api/ctm/customer-nationalities/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer nationalities'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmNationalityRecord(row);
  },

  deleteNationality: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-nationalities/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer nationalities'
    );
  },
};

