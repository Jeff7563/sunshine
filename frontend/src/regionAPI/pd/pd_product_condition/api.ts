import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductConditionRecord, PdProductConditionUpsertPayload } from './types';

const ENDPOINT = '/api/pd/pd_product_setup_condition/conditions';

export const pdProductConditionAPI = {
  listConditions: async (): Promise<PdProductConditionRecord[]> => {
    const res = await requestJson<PdApiResponse<PdProductConditionRecord[]> | PdProductConditionRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch condition',
    );
    return unwrapPdRows(res);
  },

  createCondition: async (payload: PdProductConditionUpsertPayload): Promise<PdProductConditionRecord> => {
    const res = await requestJson<PdApiResponse<PdProductConditionRecord> | PdProductConditionRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create condition',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create condition');
    return row;
  },

  updateCondition: async (id: number, payload: PdProductConditionUpsertPayload): Promise<PdProductConditionRecord> => {
    const res = await requestJson<PdApiResponse<PdProductConditionRecord> | PdProductConditionRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update condition',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update condition');
    return row;
  },

  deleteCondition: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete condition',
    );
  },
};
