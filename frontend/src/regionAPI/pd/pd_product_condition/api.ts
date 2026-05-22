// RegionAPI: API layer
// File: pd\pd_product_condition\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, type PdLookupItem, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductConditionRecord, PdProductConditionUpsertPayload } from './types';

export const pdProductConditionAPI = {
  listConditions: async (): Promise<PdProductConditionRecord[]> => {
    const res = await requestJson<PdApiResponse<PdLookupItem[]> | PdLookupItem[]>(
      '/api/pd/pd_product_setup_condition/conditions',
      { method: 'GET' },
      'Failed to fetch conditions'
    );
    return unwrapPdRows(res);
  },

  createCondition: async (payload: PdProductConditionUpsertPayload): Promise<PdProductConditionRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      '/api/pd/pd_product_setup_condition/conditions',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create condition'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create condition');
    return row;
  },

  updateCondition: async (id: number, payload: PdProductConditionUpsertPayload): Promise<PdProductConditionRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      `/api/pd/pd_product_setup_condition/conditions/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update condition'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update condition');
    return row;
  },

  deleteCondition: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_condition/conditions/${id}`,
      { method: 'DELETE' },
      'Failed to delete condition'
    );
  },
};
