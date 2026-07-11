// RegionAPI: API layer
// File: ctm\ctm_card_citizen_type\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse, pickId } from '../../og/shared';
import type { CtmCardCitizenTypeRecord, CtmCardCitizenTypeUpsertPayload } from './types';

interface CtmCardCitizenTypeResponse {
  id: number;
  citizen_type_code: string;
  citizen_type_name: string;
}

const toCtmCardCitizenTypeRecord = (item: CtmCardCitizenTypeResponse): CtmCardCitizenTypeRecord => ({
  id: pickId(item as unknown as Record<string, unknown>),
  citizen_type_code: item.citizen_type_code,
  citizen_type_name: item.citizen_type_name,
});

export const ctmCardCitizenTypeAPI = {
  listCardCitizenTypes: async (): Promise<CtmCardCitizenTypeRecord[]> => {
    const res = await requestJson<ApiResponse<CtmCardCitizenTypeResponse[]> | CtmCardCitizenTypeResponse[]>(
      '/api/ctm/citizen-card-types',
      { method: 'GET' },
      'Failed to fetch customer citizen card types'
    );
    return unwrapRows(res).map(toCtmCardCitizenTypeRecord);
  },

  createCardCitizenType: async (payload: CtmCardCitizenTypeUpsertPayload): Promise<CtmCardCitizenTypeRecord> => {
    const res = await requestJson<ApiResponse<CtmCardCitizenTypeResponse> | CtmCardCitizenTypeResponse>(
      '/api/ctm/citizen-card-types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer citizen card type'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmCardCitizenTypeRecord(row);
  },

  updateCardCitizenType: async (id: number, payload: CtmCardCitizenTypeUpsertPayload): Promise<CtmCardCitizenTypeRecord> => {
    const res = await requestJson<ApiResponse<CtmCardCitizenTypeResponse> | CtmCardCitizenTypeResponse>(
      `/api/ctm/citizen-card-types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer citizen card type'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmCardCitizenTypeRecord(row);
  },

  deleteCardCitizenType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/citizen-card-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer citizen card type'
    );
  },
};
