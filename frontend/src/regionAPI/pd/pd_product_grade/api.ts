// RegionAPI: API layer
// File: pd\pd_product_grade\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, type PdLookupItem, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductGradeRecord, PdProductGradeUpsertPayload } from './types';

export const pdProductGradeAPI = {
  listGrades: async (): Promise<PdProductGradeRecord[]> => {
    const res = await requestJson<PdApiResponse<PdLookupItem[]> | PdLookupItem[]>(
      '/api/pd/pd_product_setup_grade/grades',
      { method: 'GET' },
      'Failed to fetch grades'
    );
    return unwrapPdRows(res);
  },

  createGrade: async (payload: PdProductGradeUpsertPayload): Promise<PdProductGradeRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      '/api/pd/pd_product_setup_grade/grades',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create grade'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create grade');
    return row;
  },

  updateGrade: async (id: number, payload: PdProductGradeUpsertPayload): Promise<PdProductGradeRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      `/api/pd/pd_product_setup_grade/grades/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update grade'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update grade');
    return row;
  },

  deleteGrade: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_grade/grades/${id}`,
      { method: 'DELETE' },
      'Failed to delete grade'
    );
  },
};
