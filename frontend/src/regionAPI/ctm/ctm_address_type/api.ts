// RegionAPI: API layer
// File: ctm\ctm_address_type\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse, pickId } from '../../og/shared';
import type { CtmAddressTypeRecord, CtmAddressTypeUpsertPayload } from './types';

interface CtmAddressTypeResponse {
  id: number;
  code: string;
  name: string;
}

const toCtmAddressTypeRecord = (item: CtmAddressTypeResponse): CtmAddressTypeRecord => ({
  id: pickId(item as unknown as Record<string, unknown>),
  code: item.code,
  name: item.name,
});

export const ctmAddressTypeAPI = {
  listAddressTypes: async (): Promise<CtmAddressTypeRecord[]> => {
    const res = await requestJson<ApiResponse<CtmAddressTypeResponse[]> | CtmAddressTypeResponse[]>(
      '/api/ctm/customer-address-types',
      { method: 'GET' },
      'Failed to fetch customer address types'
    );
    return unwrapRows(res).map(toCtmAddressTypeRecord);
  },

  createAddressType: async (payload: CtmAddressTypeUpsertPayload): Promise<CtmAddressTypeRecord> => {
    const res = await requestJson<ApiResponse<CtmAddressTypeResponse> | CtmAddressTypeResponse>(
      '/api/ctm/customer-address-types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer address type'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmAddressTypeRecord(row);
  },

  updateAddressType: async (id: number, payload: CtmAddressTypeUpsertPayload): Promise<CtmAddressTypeRecord> => {
    const res = await requestJson<ApiResponse<CtmAddressTypeResponse> | CtmAddressTypeResponse>(
      `/api/ctm/customer-address-types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer address type'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmAddressTypeRecord(row);
  },

  deleteAddressType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-address-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer address type'
    );
  },
};
