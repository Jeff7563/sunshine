import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { ProductDiscontinuedTypeRecord, ProductDiscontinuedTypeUpsertPayload } from './types';

const ENDPOINT = '/api/pd-product-discontinued-types';

export const pdProductDiscontinuedTypesAPI = {
  listDiscontinuedTypes: async (): Promise<ProductDiscontinuedTypeRecord[]> => {
    const res = await requestJson<PdApiResponse<ProductDiscontinuedTypeRecord[]> | ProductDiscontinuedTypeRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch discontinued type',
    );
    return unwrapPdRows(res);
  },

  createDiscontinuedType: async (payload: ProductDiscontinuedTypeUpsertPayload): Promise<ProductDiscontinuedTypeRecord> => {
    const res = await requestJson<PdApiResponse<ProductDiscontinuedTypeRecord> | ProductDiscontinuedTypeRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create discontinued type',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create discontinued type');
    return row;
  },

  updateDiscontinuedType: async (id: number, payload: ProductDiscontinuedTypeUpsertPayload): Promise<ProductDiscontinuedTypeRecord> => {
    const res = await requestJson<PdApiResponse<ProductDiscontinuedTypeRecord> | ProductDiscontinuedTypeRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update discontinued type',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update discontinued type');
    return row;
  },

  deleteDiscontinuedType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete discontinued type',
    );
  },
};
