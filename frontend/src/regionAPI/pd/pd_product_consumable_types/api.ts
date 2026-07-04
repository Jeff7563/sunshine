// RegionAPI: API client
// File: pd\pd_product_consumable_types\api.ts
// Purpose: HTTP calls for pd-product-consumable-types.
// Used by: หน้าประเภทของใช้สำนักงาน
//   @/features/parameters/setup-system/setup-office-supply-type/pages/OfficeSupplyTypePage.tsx

import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductConsumableTypesRecord, PdProductConsumableTypesUpsertPayload } from './types';

const ENDPOINT = '/api/pd-product-consumable-types';

export const pdProductConsumableTypesAPI = {
  listConsumables: async (): Promise<PdProductConsumableTypesRecord[]> => {
    const res = await requestJson<PdApiResponse<PdProductConsumableTypesRecord[]> | PdProductConsumableTypesRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch consumable type',
    );
    return unwrapPdRows(res);
  },

  createConsumable: async (payload: PdProductConsumableTypesUpsertPayload): Promise<PdProductConsumableTypesRecord> => {
    const res = await requestJson<PdApiResponse<PdProductConsumableTypesRecord> | PdProductConsumableTypesRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create consumable type',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create consumable type');
    return row;
  },

  updateConsumable: async (id: number, payload: PdProductConsumableTypesUpsertPayload): Promise<PdProductConsumableTypesRecord> => {
    const res = await requestJson<PdApiResponse<PdProductConsumableTypesRecord> | PdProductConsumableTypesRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update consumable type',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update consumable type');
    return row;
  },

  deleteConsumable: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete consumable type',
    );
  },
};
