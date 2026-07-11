// RegionAPI: API layer
// File: vat\vat_config\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { VatConfigRecord, VatConfigUpsertPayload } from './types';

interface VatConfigResponse {
  vat_config_id?: number;
  rate?: number;
  is_active?: boolean;
}

const toVatConfigRecord = (item: VatConfigResponse): VatConfigRecord => ({
  vat_config_id: item.vat_config_id ?? 0,
  rate: item.rate ?? 0,
  is_active: item.is_active ?? true,
});

export const vatConfigAPI = {
  listVatConfig: async (): Promise<VatConfigRecord[]> => {
    const res = await requestJson<ApiResponse<VatConfigResponse[]> | VatConfigResponse[]>(
      '/api/vat-config',
      { method: 'GET' },
      'Failed to fetch vat config list'
    );

    return unwrapRows(res).map(toVatConfigRecord);
  },

  listActiveVatConfig: async (): Promise<VatConfigRecord[]> => {
    const res = await requestJson<ApiResponse<VatConfigResponse[]> | VatConfigResponse[]>(
      '/api/vat-config/active',
      { method: 'GET' },
      'Failed to fetch active vat config list'
    );

    return unwrapRows(res).map(toVatConfigRecord);
  },

  createVatConfig: async (payload: VatConfigUpsertPayload): Promise<VatConfigRecord> => {
    const res = await requestJson<ApiResponse<VatConfigResponse> | VatConfigResponse>(
      '/api/vat-config',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create vat config'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create vat config');
    return toVatConfigRecord(row);
  },

  updateVatConfig: async (id: number, payload: VatConfigUpsertPayload): Promise<VatConfigRecord> => {
    const res = await requestJson<ApiResponse<VatConfigResponse> | VatConfigResponse>(
      `/api/vat-config/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update vat config'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update vat config');
    return toVatConfigRecord(row);
  },

  deleteVatConfig: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/vat-config/${id}`,
      { method: 'DELETE' },
      'Failed to delete vat config'
    );
  },

  restoreVatConfig: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/vat-config/${id}/restore`,
      { method: 'POST' },
      'Failed to restore vat config'
    );
  },
};