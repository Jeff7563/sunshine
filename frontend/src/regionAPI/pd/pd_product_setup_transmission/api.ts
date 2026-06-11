// RegionAPI: API layer
// File: pd\pd_product_setup_transmission\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data (เกียร์รถ).

import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type {
  PdProductTransmissionRecord,
  PdProductTransmissionUpsertPayload,
} from './types';

interface BackendPdProductTransmission {
  id: number;
  transmission_id?: number;
  code: string;
  transmission_code?: string;
  name: string;
  transmission_name?: string;
  is_active?: boolean;
}

const toPdProductTransmissionRecord = (
  item: BackendPdProductTransmission,
): PdProductTransmissionRecord => ({
  id: item.id ?? item.transmission_id ?? 0,
  code: item.code ?? item.transmission_code ?? "",
  name: item.name ?? item.transmission_name ?? "",
  is_active: item.is_active,
});

export const pdProductTransmissionAPI = {
  listTransmissions: async (): Promise<PdProductTransmissionRecord[]> => {
    const res = await requestJson<
      PdApiResponse<BackendPdProductTransmission[]> | BackendPdProductTransmission[]
    >(
      '/api/pd/pd_product_setup_transmission/transmissions',
      { method: 'GET' },
      'Failed to fetch transmissions'
    );
    return unwrapPdRows(res).map(toPdProductTransmissionRecord);
  },

  createTransmission: async (
    payload: PdProductTransmissionUpsertPayload,
  ): Promise<PdProductTransmissionRecord> => {
    const res = await requestJson<
      PdApiResponse<BackendPdProductTransmission> | BackendPdProductTransmission
    >(
      '/api/pd/pd_product_setup_transmission/transmissions',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create transmission'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create transmission');
    return toPdProductTransmissionRecord(row);
  },

  updateTransmission: async (
    id: number,
    payload: PdProductTransmissionUpsertPayload,
  ): Promise<PdProductTransmissionRecord> => {
    const res = await requestJson<
      PdApiResponse<BackendPdProductTransmission> | BackendPdProductTransmission
    >(
      `/api/pd/pd_product_setup_transmission/transmissions/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update transmission'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update transmission');
    return toPdProductTransmissionRecord(row);
  },

  deleteTransmission: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_transmission/transmissions/${id}`,
      { method: 'DELETE' },
      'Failed to delete transmission'
    );
  },
};
