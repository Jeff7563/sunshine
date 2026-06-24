// RegionAPI: API layer
// File: ctm\ctm_age_range\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { CtmAgeRangeRecord, CtmAgeRangeUpsertPayload } from './types';

interface BackendCtmAgeRange {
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

const toCtmAgeRangeRecord = (item: BackendCtmAgeRange): CtmAgeRangeRecord => ({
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

export const ctmAgeRangeAPI = {
  listAgeRanges: async (): Promise<CtmAgeRangeRecord[]> => {
    const res = await requestJson<ApiResponse<BackendCtmAgeRange[]> | BackendCtmAgeRange[]>(
      '/api/ctm/customer-age-ranges',
      { method: 'GET' },
      'Failed to fetch customer age ranges'
    );
    return unwrapRows(res).map(toCtmAgeRangeRecord);
  },

  createAgeRange: async (payload: CtmAgeRangeUpsertPayload): Promise<CtmAgeRangeRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmAgeRange> | BackendCtmAgeRange>(
      '/api/ctm/customer-age-ranges',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer age ranges'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmAgeRangeRecord(row);
  },

  updateAgeRange: async (id: number, payload: CtmAgeRangeUpsertPayload): Promise<CtmAgeRangeRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmAgeRange> | BackendCtmAgeRange>(
      `/api/ctm/customer-age-ranges/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer age ranges'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmAgeRangeRecord(row);
  },

  deleteAgeRange: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-age-ranges/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer age ranges'
    );
  },
};

