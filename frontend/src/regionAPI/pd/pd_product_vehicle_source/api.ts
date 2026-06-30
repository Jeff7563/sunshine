// RegionAPI: API layer
// File: pd\pd_product_vehicle_source\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdVehicleSourceRecord, PdVehicleSourceUpsertPayload } from './types';

const BASE = '/api/pd/pd_product_vehicle_source/sources';

export const pdVehicleSourceAPI = {
  list: async (): Promise<PdVehicleSourceRecord[]> => {
    const res = await requestJson<PdApiResponse<PdVehicleSourceRecord[]> | PdVehicleSourceRecord[]>(
      BASE,
      { method: 'GET' },
      'Failed to fetch vehicle sources'
    );
    return unwrapPdRows(res);
  },

  create: async (payload: PdVehicleSourceUpsertPayload): Promise<PdVehicleSourceRecord> => {
    const res = await requestJson<PdApiResponse<PdVehicleSourceRecord> | PdVehicleSourceRecord>(
      BASE,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create vehicle source'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create vehicle source');
    return row;
  },

  update: async (id: number, payload: PdVehicleSourceUpsertPayload): Promise<PdVehicleSourceRecord> => {
    const res = await requestJson<PdApiResponse<PdVehicleSourceRecord> | PdVehicleSourceRecord>(
      `${BASE}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update vehicle source'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update vehicle source');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${BASE}/${id}`,
      { method: 'DELETE' },
      'Failed to delete vehicle source'
    );
  },
};
