// RegionAPI: API layer
// File: vat\vat_types\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { VatTypeRecord, VatTypeUpsertPayload } from './types';

interface BackendVatType {
  id?: number;
  code?: string;
  name?: string;
  is_active?: boolean;
}

const toVatTypeRecord = (item: BackendVatType): VatTypeRecord => ({
  id: item.id ?? 0,
  code: item.code ?? '',
  name: item.name ?? '',
  is_active: item.is_active ?? true,
});

export const vatTypesAPI = {
  listVatTypes: async (): Promise<VatTypeRecord[]> => {
    const res = await requestJson<ApiResponse<BackendVatType[]> | BackendVatType[]>(
      '/api/vat-types',
      { method: 'GET' },
      'Failed to fetch vat types list',
    );

    return unwrapRows(res).map(toVatTypeRecord);
  },

  createVatType: async (payload: VatTypeUpsertPayload): Promise<VatTypeRecord> => {
    const res = await requestJson<ApiResponse<BackendVatType> | BackendVatType>(
      '/api/vat-types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create vat type',
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create vat type');
    return toVatTypeRecord(row);
  },

  updateVatType: async (
    id: number,
    payload: VatTypeUpsertPayload,
  ): Promise<VatTypeRecord> => {
    const res = await requestJson<ApiResponse<BackendVatType> | BackendVatType>(
      `/api/vat-types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update vat type',
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update vat type');
    return toVatTypeRecord(row);
  },
};
