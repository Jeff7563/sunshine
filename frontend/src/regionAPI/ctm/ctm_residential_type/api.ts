// RegionAPI: API layer
// File: ctm\ctm_residential_type\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { CtmResidentialTypeRecord, CtmResidentialTypeUpsertPayload } from './types';

interface BackendCtmResidentialType {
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

const toCtmResidentialTypeRecord = (item: BackendCtmResidentialType): CtmResidentialTypeRecord => ({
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

export const ctmResidentialTypeAPI = {
  listResidentialTypes: async (): Promise<CtmResidentialTypeRecord[]> => {
    const res = await requestJson<ApiResponse<BackendCtmResidentialType[]> | BackendCtmResidentialType[]>(
      '/api/ctm/customer-residential-types',
      { method: 'GET' },
      'Failed to fetch customer residential types'
    );
    return unwrapRows(res).map(toCtmResidentialTypeRecord);
  },

  createResidentialType: async (payload: CtmResidentialTypeUpsertPayload): Promise<CtmResidentialTypeRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmResidentialType> | BackendCtmResidentialType>(
      '/api/ctm/customer-residential-types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer residential types'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmResidentialTypeRecord(row);
  },

  updateResidentialType: async (id: number, payload: CtmResidentialTypeUpsertPayload): Promise<CtmResidentialTypeRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmResidentialType> | BackendCtmResidentialType>(
      `/api/ctm/customer-residential-types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer residential types'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmResidentialTypeRecord(row);
  },

  deleteResidentialType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-residential-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer residential types'
    );
  },
};

