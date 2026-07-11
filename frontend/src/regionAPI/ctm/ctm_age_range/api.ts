import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse, pickId } from '../../og/shared';
import type { CtmAgeRangeRecord, CtmAgeRangeUpsertPayload } from './types';

interface CtmAgeRangeResponse {
  id: number;
  code: string;
  name: string;
  score?: number;
  remark?: string;
  is_active?: boolean;
  min_age?: number;
  max_age?: number;
  min_income?: number;
  max_income?: number;
  company_os_id?: number | null;
  created_at?: string | null;
  created_by?: string | null;
  updated_at?: string | null;
  updated_by?: string | null;
}

const toCtmAgeRangeRecord = (item: CtmAgeRangeResponse): CtmAgeRangeRecord => ({
  id: pickId(item as unknown as Record<string, unknown>),
  code: item.code,
  name: item.name,
  score: item.score,
  remark: item.remark || '',
  is_active: item.is_active,
  min_age: item.min_age,
  max_age: item.max_age,
  min_income: item.min_income,
  max_income: item.max_income,
  company_os_id: item.company_os_id,
  created_at: item.created_at,
  created_by: item.created_by,
  updated_at: item.updated_at,
  updated_by: item.updated_by,
});

const ENDPOINT = '/api/ctm/customer-age-ranges';

export const ctmAgeRangeAPI = {
  listAgeRanges: async (): Promise<CtmAgeRangeRecord[]> => {
    const res = await requestJson<ApiResponse<CtmAgeRangeResponse[]> | CtmAgeRangeResponse[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch customer age ranges',
    );
    return unwrapRows(res).map(toCtmAgeRangeRecord);
  },

  createAgeRange: async (payload: CtmAgeRangeUpsertPayload): Promise<CtmAgeRangeRecord> => {
    const res = await requestJson<ApiResponse<CtmAgeRangeResponse> | CtmAgeRangeResponse>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create customer age ranges',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create customer age ranges');
    return toCtmAgeRangeRecord(row);
  },

  updateAgeRange: async (id: number, payload: CtmAgeRangeUpsertPayload): Promise<CtmAgeRangeRecord> => {
    const res = await requestJson<ApiResponse<CtmAgeRangeResponse> | CtmAgeRangeResponse>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update customer age ranges',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update customer age ranges');
    return toCtmAgeRangeRecord(row);
  },

  deleteAgeRange: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer age ranges',
    );
  },
};
