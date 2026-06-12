// RegionAPI: API layer
// File: pr\pr_promotion\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data (โปรโมชัน).

import { requestJson } from '../../shared';
import type { ApiResponse } from '../../og/shared';
import { unwrapRow, unwrapRows } from '../../og/shared';
import type { PrPromotionRecord, PrPromotionUpsertPayload } from './types';

const buildListEndpoint = (includeInactive?: boolean): string => {
  if (includeInactive) {
    return '/api/pr-promotion?include_inactive=true';
  }
  return '/api/pr-promotion';
};

export const prPromotionAPI = {
  listPromotions: async (includeInactive = false): Promise<PrPromotionRecord[]> => {
    const res = await requestJson<ApiResponse<PrPromotionRecord[]> | PrPromotionRecord[]>(
      buildListEndpoint(includeInactive),
      { method: 'GET' },
      'Failed to fetch promotion list'
    );

    return unwrapRows(res);
  },

  listActivePromotions: async (): Promise<PrPromotionRecord[]> => {
    const res = await requestJson<ApiResponse<PrPromotionRecord[]> | PrPromotionRecord[]>(
      '/api/pr-promotion/active',
      { method: 'GET' },
      'Failed to fetch active promotion list'
    );

    return unwrapRows(res);
  },

  getPromotion: async (id: number): Promise<PrPromotionRecord> => {
    const res = await requestJson<ApiResponse<PrPromotionRecord> | PrPromotionRecord>(
      `/api/pr-promotion/${id}`,
      { method: 'GET' },
      'Failed to fetch promotion'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to fetch promotion');
    return row;
  },

  createPromotion: async (payload: PrPromotionUpsertPayload): Promise<PrPromotionRecord> => {
    const res = await requestJson<ApiResponse<PrPromotionRecord> | PrPromotionRecord>(
      '/api/pr-promotion',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create promotion'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create promotion');
    return row;
  },

  updatePromotion: async (id: number, payload: PrPromotionUpsertPayload): Promise<PrPromotionRecord> => {
    const res = await requestJson<ApiResponse<PrPromotionRecord> | PrPromotionRecord>(
      `/api/pr-promotion/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update promotion'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update promotion');
    return row;
  },

  deletePromotion: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pr-promotion/${id}`,
      { method: 'DELETE' },
      'Failed to delete promotion'
    );
  },

  restorePromotion: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pr-promotion/${id}/restore`,
      { method: 'POST' },
      'Failed to restore promotion'
    );
  },
};
