// RegionAPI: API layer
// File: pr\pr_freebie\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import type { ApiResponse } from '../../og/shared';
import { unwrapRow, unwrapRows } from '../../og/shared';
import type { PrFreebieRecord, PrFreebieUpsertUpsertPayload } from './types';

const buildListEndpoint = (includeInactive?: boolean): string => {
  if (includeInactive) {
    return '/api/pr-freebie?include_inactive=true';
  }
  return '/api/pr-freebie';
};

export const prFreebieAPI = {
  listPrFreebie: async (includeInactive = false): Promise<PrFreebieRecord[]> => {
    const res = await requestJson<ApiResponse<PrFreebieRecord[]> | PrFreebieRecord[]>(
      buildListEndpoint(includeInactive),
      { method: 'GET' },
      'Failed to fetch pr freebie list'
    );

    return unwrapRows(res);
  },

  listActivePrFreebie: async (): Promise<PrFreebieRecord[]> => {
    const res = await requestJson<ApiResponse<PrFreebieRecord[]> | PrFreebieRecord[]>(
      '/api/pr-freebie/active',
      { method: 'GET' },
      'Failed to fetch active pr freebie list'
    );

    return unwrapRows(res);
  },

  createPrFreebie: async (payload: PrFreebieUpsertUpsertPayload): Promise<PrFreebieRecord> => {
    const res = await requestJson<ApiResponse<PrFreebieRecord> | PrFreebieRecord>(
      '/api/pr-freebie',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create pr freebie'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create pr freebie');
    return row;
  },

  updatePrFreebie: async (id: number, payload: PrFreebieUpsertUpsertPayload): Promise<PrFreebieRecord> => {
    const res = await requestJson<ApiResponse<PrFreebieRecord> | PrFreebieRecord>(
      `/api/pr-freebie/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update pr freebie'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update pr freebie');
    return row;
  },

  deletePrFreebie: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pr-freebie/${id}`,
      { method: 'DELETE' },
      'Failed to delete pr freebie'
    );
  },

  restorePrFreebie: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pr-freebie/${id}/restore`,
      { method: 'POST' },
      'Failed to restore pr freebie'
    );
  },
};
