// RegionAPI: API layer
// File: ctm\ctm_identification_card_type\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { CtmIdentificationCardTypeRecord, CtmIdentificationCardTypeUpsertPayload } from './types';

interface BackendCtmIdentificationCardType {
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

const toCtmIdentificationCardTypeRecord = (item: BackendCtmIdentificationCardType): CtmIdentificationCardTypeRecord => ({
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

export const ctmIdentificationCardTypeAPI = {
  listIdentificationCardTypes: async (): Promise<CtmIdentificationCardTypeRecord[]> => {
    const res = await requestJson<ApiResponse<BackendCtmIdentificationCardType[]> | BackendCtmIdentificationCardType[]>(
      '/api/ctm/customer-identification-card-types',
      { method: 'GET' },
      'Failed to fetch customer identification card types'
    );
    return unwrapRows(res).map(toCtmIdentificationCardTypeRecord);
  },

  createIdentificationCardType: async (payload: CtmIdentificationCardTypeUpsertPayload): Promise<CtmIdentificationCardTypeRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmIdentificationCardType> | BackendCtmIdentificationCardType>(
      '/api/ctm/customer-identification-card-types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer identification card types'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmIdentificationCardTypeRecord(row);
  },

  updateIdentificationCardType: async (id: number, payload: CtmIdentificationCardTypeUpsertPayload): Promise<CtmIdentificationCardTypeRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmIdentificationCardType> | BackendCtmIdentificationCardType>(
      `/api/ctm/customer-identification-card-types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer identification card types'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmIdentificationCardTypeRecord(row);
  },

  deleteIdentificationCardType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-identification-card-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer identification card types'
    );
  },
};

