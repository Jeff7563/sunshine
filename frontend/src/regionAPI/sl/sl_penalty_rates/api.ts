import { SlPenaltyRatesUpsertPayload } from '@/regionAPI/sl/sl_penalty_rates/types';
// RegionAPI: API layer
// File: sl\sl_penalty_rates\api.ts

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { SlPenaltyRateRecord, CreatePenaltyRateUpsertPayload } from './types';

export const slPenaltyRateAPI = {
  listRates: async (): Promise<SlPenaltyRateRecord[]> => {
    const res = await requestJson<ApiResponse<SlPenaltyRateRecord[]> | SlPenaltyRateRecord[]>(
      '/api/sl/penalty-rates',
      { method: 'GET' },
      'Failed to fetch penalty rates'
    );
    return unwrapRows(res);
  },

  getRate: async (id: number): Promise<SlPenaltyRateRecord | undefined> => {
    const res = await requestJson<ApiResponse<SlPenaltyRateRecord> | SlPenaltyRateRecord>(
      `/api/sl/penalty-rates/${id}`,
      { method: 'GET' },
      `Failed to fetch penalty rate ${id}`
    );
    return unwrapRow(res);
  },

  createRate: async (payload: SlPenaltyRatesUpsertPayload): Promise<SlPenaltyRateRecord | undefined> => {
    const res = await requestJson<ApiResponse<SlPenaltyRateRecord> | SlPenaltyRateRecord>(
      '/api/sl/penalty-rates',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create penalty rate'
    );
    return unwrapRow(res);
  },

  updateRate: async (id: number, payload: SlPenaltyRatesUpsertPayload): Promise<SlPenaltyRateRecord | undefined> => {
    const res = await requestJson<ApiResponse<SlPenaltyRateRecord> | SlPenaltyRateRecord>(
      `/api/sl/penalty-rates/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      `Failed to update penalty rate ${id}`
    );
    return unwrapRow(res);
  },

  deleteRate: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/sl/penalty-rates/${id}`,
      { method: 'DELETE' },
      `Failed to delete penalty rate ${id}`
    );
  },
};
