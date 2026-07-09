import { PdProductTypeVehicleItemRecord } from '@/regionAPI/pd/pd_product_type_vehicle/types';
// RegionAPI: API layer
// File: pd\pd_product_type_vehicle\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductTypeVehicleItemRecord, PdProductTypeVehicleUpsertPayload } from './types';

const BASE = '/api/pd/pd_product_type_vehicle/types';

export const pdProductTypeVehicleAPI = {
  list: async (): Promise<PdProductTypeVehicleItemRecord[]> => {
    const res = await requestJson<PdApiResponse<PdProductTypeVehicleItemRecord[]> | PdProductTypeVehicleItemRecord[]>(
      BASE,
      { method: 'GET' },
      'Failed to fetch product type vehicles'
    );
    return unwrapPdRows(res);
  },

  create: async (payload: PdProductTypeVehicleUpsertPayload): Promise<PdProductTypeVehicleItemRecord> => {
    const res = await requestJson<PdApiResponse<PdProductTypeVehicleItemRecord> | PdProductTypeVehicleItemRecord>(
      BASE,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create product type vehicle'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create product type vehicle');
    return row;
  },

  update: async (id: number, payload: PdProductTypeVehicleUpsertPayload): Promise<PdProductTypeVehicleItemRecord> => {
    const res = await requestJson<PdApiResponse<PdProductTypeVehicleItemRecord> | PdProductTypeVehicleItemRecord>(
      `${BASE}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update product type vehicle'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update product type vehicle');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${BASE}/${id}`,
      { method: 'DELETE' },
      'Failed to delete product type vehicle'
    );
  },
};
