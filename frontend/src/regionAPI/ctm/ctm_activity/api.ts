// RegionAPI: API layer
// File: ctm\ctm_activity\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { CtmActivityRecord, CtmActivityUpsertPayload } from './types';

interface BackendCtmActivity {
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

const toCtmActivityRecord = (item: BackendCtmActivity): CtmActivityRecord => ({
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

export const ctmActivityAPI = {
  listActivities: async (): Promise<CtmActivityRecord[]> => {
    const res = await requestJson<ApiResponse<BackendCtmActivity[]> | BackendCtmActivity[]>(
      '/api/ctm/customer-activities',
      { method: 'GET' },
      'Failed to fetch customer activities'
    );
    return unwrapRows(res).map(toCtmActivityRecord);
  },

  createActivity: async (payload: CtmActivityUpsertPayload): Promise<CtmActivityRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmActivity> | BackendCtmActivity>(
      '/api/ctm/customer-activities',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer activities'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmActivityRecord(row);
  },

  updateActivity: async (id: number, payload: CtmActivityUpsertPayload): Promise<CtmActivityRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmActivity> | BackendCtmActivity>(
      `/api/ctm/customer-activities/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer activities'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmActivityRecord(row);
  },

  deleteActivity: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-activities/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer activities'
    );
  },
};

