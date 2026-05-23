// RegionAPI: API layer
// File: pd\pd_product_design_style\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, type PdLookupItem, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductDesignStyleRecord, PdProductDesignStyleUpsertPayload } from './types';

export const pdProductDesignStyleAPI = {
  listDesignStyles: async (): Promise<PdProductDesignStyleRecord[]> => {
    const res = await requestJson<PdApiResponse<PdLookupItem[]> | PdLookupItem[]>(
      '/api/pd/pd_product_setup_design_style/design-styles',
      { method: 'GET' },
      'Failed to fetch design styles'
    );
    return unwrapPdRows(res);
  },

  createDesignStyle: async (payload: PdProductDesignStyleUpsertPayload): Promise<PdProductDesignStyleRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      '/api/pd/pd_product_setup_design_style/design-styles',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create design style'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create design style');
    return row;
  },

  updateDesignStyle: async (id: number, payload: PdProductDesignStyleUpsertPayload): Promise<PdProductDesignStyleRecord> => {
    const res = await requestJson<PdApiResponse<PdLookupItem> | PdLookupItem>(
      `/api/pd/pd_product_setup_design_style/design-styles/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update design style'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update design style');
    return row;
  },

  deleteDesignStyle: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_design_style/design-styles/${id}`,
      { method: 'DELETE' },
      'Failed to delete design style'
    );
  },
};
