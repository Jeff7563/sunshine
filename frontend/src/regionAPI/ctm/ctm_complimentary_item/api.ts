import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse, pickId } from '../../og/shared';
import type { CtmComplimentaryItemRecord, CtmComplimentaryItemUpsertPayload } from './types';

interface CtmComplimentaryItemResponse {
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
}

const toCtmComplimentaryItemRecord = (item: CtmComplimentaryItemResponse): CtmComplimentaryItemRecord => ({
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
});

const ENDPOINT = '/api/ctm/customer-complimentary-items';

export const ctmComplimentaryItemAPI = {
  listComplimentaryItems: async (): Promise<CtmComplimentaryItemRecord[]> => {
    const res = await requestJson<ApiResponse<CtmComplimentaryItemResponse[]> | CtmComplimentaryItemResponse[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch customer complimentary items',
    );
    return unwrapRows(res).map(toCtmComplimentaryItemRecord);
  },

  createComplimentaryItem: async (payload: CtmComplimentaryItemUpsertPayload): Promise<CtmComplimentaryItemRecord> => {
    const res = await requestJson<ApiResponse<CtmComplimentaryItemResponse> | CtmComplimentaryItemResponse>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create customer complimentary items',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create customer complimentary items');
    return toCtmComplimentaryItemRecord(row);
  },

  updateComplimentaryItem: async (id: number, payload: CtmComplimentaryItemUpsertPayload): Promise<CtmComplimentaryItemRecord> => {
    const res = await requestJson<ApiResponse<CtmComplimentaryItemResponse> | CtmComplimentaryItemResponse>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update customer complimentary items',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update customer complimentary items');
    return toCtmComplimentaryItemRecord(row);
  },

  deleteComplimentaryItem: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer complimentary items',
    );
  },
};
