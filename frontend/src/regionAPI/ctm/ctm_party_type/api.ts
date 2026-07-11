// RegionAPI: API layer
// File: ctm\ctm_party_type\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse, pickId } from '../../og/shared';
import type { CtmPartyTypeRecord, CtmPartyTypeUpsertPayload } from './types';

interface CtmPartyTypeResponse {
  id: number;
  code: string;
  name: string;
}

const toCtmPartyTypeRecord = (item: CtmPartyTypeResponse): CtmPartyTypeRecord => ({
  id: pickId(item as unknown as Record<string, unknown>),
  code: item.code,
  name: item.name,
});

export const ctmPartyTypeAPI = {
  listPartyTypes: async (): Promise<CtmPartyTypeRecord[]> => {
    const res = await requestJson<ApiResponse<CtmPartyTypeResponse[]> | CtmPartyTypeResponse[]>(
      '/api/ctm/party-types',
      { method: 'GET' },
      'Failed to fetch party types'
    );
    return unwrapRows(res).map(toCtmPartyTypeRecord);
  },

  createPartyType: async (payload: CtmPartyTypeUpsertPayload): Promise<CtmPartyTypeRecord> => {
    const res = await requestJson<ApiResponse<CtmPartyTypeResponse> | CtmPartyTypeResponse>(
      '/api/ctm/party-types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create party type'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmPartyTypeRecord(row);
  },

  updatePartyType: async (id: number, payload: CtmPartyTypeUpsertPayload): Promise<CtmPartyTypeRecord> => {
    const res = await requestJson<ApiResponse<CtmPartyTypeResponse> | CtmPartyTypeResponse>(
      `/api/ctm/party-types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update party type'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmPartyTypeRecord(row);
  },

  deletePartyType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/party-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete party type'
    );
  },
};
