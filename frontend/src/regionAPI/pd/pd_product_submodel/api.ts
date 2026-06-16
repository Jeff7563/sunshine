// RegionAPI: API layer
// File: pd\pd_product_submodel\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductSubmodelRecord, PdProductSubmodelUpsertPayload } from './types';

export const pdProductSubmodelAPI = {
  listSubmodels: async (modelId?: number): Promise<PdProductSubmodelRecord[]> => {
    const query = modelId ? `?model_id=${modelId}` : '';
    const res = await requestJson<PdApiResponse<PdProductSubmodelRecord[]> | PdProductSubmodelRecord[]>(
      `/api/pd/pd_product_setup_submodel/submodels${query}`,
      { method: 'GET' },
      'Failed to fetch product submodels'
    );
    return unwrapPdRows(res) as PdProductSubmodelRecord[];
  },

  createSubmodel: async (payload: PdProductSubmodelUpsertPayload): Promise<PdProductSubmodelRecord> => {
    const res = await requestJson<PdApiResponse<PdProductSubmodelRecord> | PdProductSubmodelRecord>(
      '/api/pd/pd_product_setup_submodel/submodels',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create product submodel'
    );
    const row = unwrapPdRow(res) as PdProductSubmodelRecord | undefined;
    if (!row) throw new Error('Failed to create product submodel');
    return row;
  },

  updateSubmodel: async (id: number, payload: PdProductSubmodelUpsertPayload): Promise<PdProductSubmodelRecord> => {
    const res = await requestJson<PdApiResponse<PdProductSubmodelRecord> | PdProductSubmodelRecord>(
      `/api/pd/pd_product_setup_submodel/submodels/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update product submodel'
    );
    const row = unwrapPdRow(res) as PdProductSubmodelRecord | undefined;
    if (!row) throw new Error('Failed to update product submodel');
    return row;
  },

  deleteSubmodel: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_submodel/submodels/${id}`,
      { method: 'DELETE' },
      'Failed to delete product submodel'
    );
  },
};
