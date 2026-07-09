// RegionAPI: API layer
// File: bk\bk_passbook\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { BkPassbookRecord, BkPassbookUpsertUpsertPayload } from './types';

export const BkPassbookAPI = {
  listBkPassbook: async (): Promise<BkPassbookRecord[]> => {
    const res = await requestJson<ApiResponse<BkPassbookRecord[]> | BkPassbookRecord[]>(
      '/api/bk-passbook',
      { method: 'GET' },
      'Failed to fetch bk passbook list'
    );

    return unwrapRows(res);
  },

  listActiveBkPassbook: async (): Promise<BkPassbookRecord[]> => {
    const res = await requestJson<ApiResponse<BkPassbookRecord[]> | BkPassbookRecord[]>(
      '/api/bk-passbook/active',
      { method: 'GET' },
      'Failed to fetch active bk passbook list'
    );

    return unwrapRows(res);
  },

  createBkPassbook: async (
    payload: BkPassbookUpsertUpsertPayload
  ): Promise<BkPassbookRecord> => {
    const res = await requestJson<ApiResponse<BkPassbookRecord> | BkPassbookRecord>(
      '/api/bk-passbook',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create bk passbook'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create bk passbook');
    return row;
  },

  updateBkPassbook: async (
    id: number,
    payload: BkPassbookUpsertUpsertPayload
  ): Promise<BkPassbookRecord> => {
    const res = await requestJson<ApiResponse<BkPassbookRecord> | BkPassbookRecord>(
      `/api/bk-passbook/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update bk passbook'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update bk passbook');
    return row;
  },

  deleteBkPassbook: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/bk-passbook/${id}`,
      { method: 'DELETE' },
      'Failed to delete bk passbook'
    );
  },

  restoreBkPassbook: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/bk-passbook/${id}/restore`,
      { method: 'POST' },
      'Failed to restore bk passbook'
    );
  },
};
