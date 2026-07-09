import { SlInterestRatesUpsertPayload } from '@/regionAPI/sl/sl_interest_rates/types';
// RegionAPI: API layer
// File: sl\sl_interest_rates\api.ts

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { SlInterestRateRecord, CreateInterestRateUpsertPayload } from './types';

export const slInterestRateAPI = {
  listRates: async (): Promise<SlInterestRateRecord[]> => {
    const res = await requestJson<ApiResponse<SlInterestRateRecord[]> | SlInterestRateRecord[]>(
      '/api/sl/interest-rates',
      { method: 'GET' },
      'Failed to fetch interest rates'
    );
    return unwrapRows(res);
  },

  getRate: async (id: number): Promise<SlInterestRateRecord | undefined> => {
    const res = await requestJson<ApiResponse<SlInterestRateRecord> | SlInterestRateRecord>(
      `/api/sl/interest-rates/${id}`,
      { method: 'GET' },
      `Failed to fetch interest rate ${id}`
    );
    return unwrapRow(res);
  },

  createRate: async (payload: SlInterestRatesUpsertPayload): Promise<SlInterestRateRecord | undefined> => {
    const res = await requestJson<ApiResponse<SlInterestRateRecord> | SlInterestRateRecord>(
      '/api/sl/interest-rates',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create interest rate'
    );
    return unwrapRow(res);
  },

  updateRate: async (id: number, payload: SlInterestRatesUpsertPayload): Promise<SlInterestRateRecord | undefined> => {
    const res = await requestJson<ApiResponse<SlInterestRateRecord> | SlInterestRateRecord>(
      `/api/sl/interest-rates/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      `Failed to update interest rate ${id}`
    );
    return unwrapRow(res);
  },

  deleteRate: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/sl/interest-rates/${id}`,
      { method: 'DELETE' },
      `Failed to delete interest rate ${id}`
    );
  },
};
