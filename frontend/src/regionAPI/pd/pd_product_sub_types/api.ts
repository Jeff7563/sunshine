import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductSubTypesRecord, PdProductSubTypesUpsertPayload } from './types';

const ENDPOINT = '/api/pd/pd_product_setup_sub_type/sub-types';

export const pdProductSubTypesAPI = {
  listSubTypes: async (): Promise<PdProductSubTypesRecord[]> => {
    const res = await requestJson<PdApiResponse<PdProductSubTypesRecord[]> | PdProductSubTypesRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch sub type',
    );
    return unwrapPdRows(res);
  },

  createSubType: async (payload: PdProductSubTypesUpsertPayload): Promise<PdProductSubTypesRecord> => {
    const res = await requestJson<PdApiResponse<PdProductSubTypesRecord> | PdProductSubTypesRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create sub type',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create sub type');
    return row;
  },

  updateSubType: async (id: number, payload: PdProductSubTypesUpsertPayload): Promise<PdProductSubTypesRecord> => {
    const res = await requestJson<PdApiResponse<PdProductSubTypesRecord> | PdProductSubTypesRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update sub type',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update sub type');
    return row;
  },

  deleteSubType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete sub type',
    );
  },
};
