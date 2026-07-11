// RegionAPI: API layer
// File: ctm\ctm_grade\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse, pickId } from '../../og/shared';
import type { CtmGradeRecord, CtmGradeUpsertPayload } from './types';

interface CtmGradeResponse {
  id: number;
  code: string;
  name: string;
  allow_credit: boolean;
  remark?: string;
  is_active: boolean;
}

const toCtmGradeRecord = (item: CtmGradeResponse): CtmGradeRecord => ({
  id: pickId(item as unknown as Record<string, unknown>),
  code: item.code,
  name: item.name,
  allow_credit: item.allow_credit,
  remark: item.remark || '',
  is_active: item.is_active,
});

export const ctmGradeAPI = {
  listGrades: async (): Promise<CtmGradeRecord[]> => {
    const res = await requestJson<ApiResponse<CtmGradeResponse[]> | CtmGradeResponse[]>(
      '/api/ctm/customer-grades',
      { method: 'GET' },
      'Failed to fetch customer grades'
    );
    return unwrapRows(res).map(toCtmGradeRecord);
  },

  createGrade: async (payload: CtmGradeUpsertPayload): Promise<CtmGradeRecord> => {
    const res = await requestJson<ApiResponse<CtmGradeResponse> | CtmGradeResponse>(
      '/api/ctm/customer-grades',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer grade'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create customer grade');
    return toCtmGradeRecord(row);
  },

  updateGrade: async (id: number, payload: CtmGradeUpsertPayload): Promise<CtmGradeRecord> => {
    const res = await requestJson<ApiResponse<CtmGradeResponse> | CtmGradeResponse>(
      `/api/ctm/customer-grades/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer grade'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update customer grade');
    return toCtmGradeRecord(row);
  },

  deleteGrade: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-grades/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer grade'
    );
  },
};
