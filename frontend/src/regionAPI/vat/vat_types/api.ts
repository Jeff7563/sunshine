// RegionAPI: API layer
// File: vat\vat_types\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { VatTypesRecord, VatTypesUpsertPayload } from './types';

interface VatTypesResponse {
  id?: number;
  name?: string;
  code?: string | null;
  is_active?: boolean;
}

const toVatTypesRecord = (item: VatTypesResponse): VatTypesRecord => ({
  id: item.id ?? 0,
  name: item.name ?? '',
  code: item.code ?? undefined,
  is_active: item.is_active ?? true,
});

export const vatTypesAPI = {
  listVatTypes: async (): Promise<VatTypesRecord[]> => {
    const res = await requestJson<ApiResponse<VatTypesResponse[]> | VatTypesResponse[]>(
      '/api/vat-types',
      { method: 'GET' },
      'Failed to fetch vat types list'
    );

    return unwrapRows(res).map(toVatTypesRecord);
  },

  createVatType: async (payload: VatTypesUpsertPayload): Promise<VatTypesRecord> => {
    const res = await requestJson<ApiResponse<VatTypesResponse> | VatTypesResponse>(
      '/api/vat-types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create vat type'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create vat type');
    return toVatTypesRecord(row);
  },

  updateVatType: async (id: number, payload: VatTypesUpsertPayload): Promise<VatTypesRecord> => {
    const res = await requestJson<ApiResponse<VatTypesResponse> | VatTypesResponse>(
      `/api/vat-types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update vat type'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update vat type');
    return toVatTypesRecord(row);
  },

  deleteVatType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/vat-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete vat type'
    );
  },
};
