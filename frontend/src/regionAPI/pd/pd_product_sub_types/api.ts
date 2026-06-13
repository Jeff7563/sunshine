// RegionAPI: API layer
// File: pd\pd_product_sub_types\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, type PdLookupItem, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductSubTypesRecord, PdProductSubTypesUpsertPayload } from './types';

export const pdProductSubTypesAPI = {
  listSubTypes: async (): Promise<PdProductSubTypesRecord[]> => {
    const res = await requestJson<PdApiResponse<PdLookupItem[]> | PdLookupItem[]>(
      '/pd_product_sub_types',
      { method: 'GET' },
      'Failed to fetch sub types'
    );
    return unwrapPdRows(res);
  },

  createSubType: async (payload: PdProductSubTypesUpsertPayload): Promise<PdProductSubTypesRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      '/pd_product_sub_types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create sub type'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create sub type');
    return row;
  },

  updateSubType: async (id: number, payload: PdProductSubTypesUpsertPayload): Promise<PdProductSubTypesRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      `/pd_product_sub_types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update sub type'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update sub type');
    return row;
  },

  deleteSubType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/pd_product_sub_types/${id}`,
      { method: 'DELETE' },
      'Failed to delete sub type'
    );
  },
};
