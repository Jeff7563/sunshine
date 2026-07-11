import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse, pickId } from '../../og/shared';
import type { CtmCareerRecord, CtmCareerUpsertPayload } from './types';

interface CtmCareerResponse {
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
  occupation_group_id?: number | null;
}

const toCtmCareerRecord = (item: CtmCareerResponse): CtmCareerRecord => ({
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
  occupation_group_id: item.occupation_group_id,
});

const ENDPOINT = '/api/ctm/customer-careers';

export const ctmCareerAPI = {
  listCareers: async (): Promise<CtmCareerRecord[]> => {
    const res = await requestJson<ApiResponse<CtmCareerResponse[]> | CtmCareerResponse[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch customer careers',
    );
    return unwrapRows(res).map(toCtmCareerRecord);
  },

  createCareer: async (payload: CtmCareerUpsertPayload): Promise<CtmCareerRecord> => {
    const res = await requestJson<ApiResponse<CtmCareerResponse> | CtmCareerResponse>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create customer careers',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create customer careers');
    return toCtmCareerRecord(row);
  },

  updateCareer: async (id: number, payload: CtmCareerUpsertPayload): Promise<CtmCareerRecord> => {
    const res = await requestJson<ApiResponse<CtmCareerResponse> | CtmCareerResponse>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update customer careers',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update customer careers');
    return toCtmCareerRecord(row);
  },

  deleteCareer: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer careers',
    );
  },
};
