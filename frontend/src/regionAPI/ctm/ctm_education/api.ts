// RegionAPI: API layer
// File: ctm\ctm_education\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse, pickId } from '../../og/shared';
import type { CtmEducationRecord, CtmEducationUpsertPayload } from './types';

interface CtmEducationResponse {
  id: number;
  code: string;
  name: string;
  is_active?: boolean;
  company_os_id?: number | null;
}

const toCtmEducationRecord = (item: CtmEducationResponse): CtmEducationRecord => ({
  id: pickId(item as unknown as Record<string, unknown>),
  code: item.code,
  name: item.name,
  is_active: item.is_active,
  company_os_id: item.company_os_id,
});

export const ctmEducationAPI = {
  listEducations: async (): Promise<CtmEducationRecord[]> => {
    const res = await requestJson<ApiResponse<CtmEducationResponse[]> | CtmEducationResponse[]>(
      '/api/ctm/customer-educations',
      { method: 'GET' },
      'Failed to fetch customer educations'
    );
    return unwrapRows(res).map(toCtmEducationRecord);
  },

  createEducation: async (payload: CtmEducationUpsertPayload): Promise<CtmEducationRecord> => {
    const res = await requestJson<ApiResponse<CtmEducationResponse> | CtmEducationResponse>(
      '/api/ctm/customer-educations',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer education'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmEducationRecord(row);
  },

  updateEducation: async (id: number, payload: CtmEducationUpsertPayload): Promise<CtmEducationRecord> => {
    const res = await requestJson<ApiResponse<CtmEducationResponse> | CtmEducationResponse>(
      `/api/ctm/customer-educations/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer education'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmEducationRecord(row);
  },

  deleteEducation: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-educations/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer education'
    );
  },
};
