import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows, mapPdDbRow } from '../pd_shared';
import type { PdProductDesignStyleRecord, PdProductDesignStyleUpsertPayload } from './types';

const ENDPOINT = '/api/pd/pd_product_setup_design_style/design-styles';

export const pdProductDesignStyleAPI = {
  listDesignStyles: async (brandId?: number): Promise<PdProductDesignStyleRecord[]> => {
    const url = brandId ? `${ENDPOINT}?brand_id=${brandId}` : ENDPOINT;
    const res = await requestJson<PdApiResponse<PdProductDesignStyleRecord[]> | PdProductDesignStyleRecord[]>(
      url,
      { method: 'GET' },
      'Failed to fetch design style',
    );
    return unwrapPdRows(res).map((r) => mapPdDbRow(r, 'pd_product_design_style'));
  },

  createDesignStyle: async (payload: PdProductDesignStyleUpsertPayload): Promise<PdProductDesignStyleRecord> => {
    const res = await requestJson<PdApiResponse<PdProductDesignStyleRecord> | PdProductDesignStyleRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create design style',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create design style');
    return mapPdDbRow(row, 'pd_product_design_style');
  },

  updateDesignStyle: async (id: number, payload: PdProductDesignStyleUpsertPayload): Promise<PdProductDesignStyleRecord> => {
    const res = await requestJson<PdApiResponse<PdProductDesignStyleRecord> | PdProductDesignStyleRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update design style',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update design style');
    return mapPdDbRow(row, 'pd_product_design_style');
  },

  deleteDesignStyle: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete design style',
    );
  },
};
