// RegionAPI: API layer
// File: pd\pd_product_brand\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductBrandRecord, PdProductBrandUpsertPayload } from './types';

interface PdProductBrandResponse {
  id: number;
  name: string;
  code?: string;
  remark?: string;
  is_active?: boolean;
  product_type_id?: number | null;
  product_type_name?: string;
}

// map โครงสร้างจาก backend -> โครงสร้างที่ใช้ใน frontend
const toPdProductBrandRecord = (item: PdProductBrandResponse): PdProductBrandRecord => ({
  id: (item as any).pd_product_brand_id ?? item.id,
  name: (item as any).pd_product_brand_name ?? item.name,
  code: item.code,
  remark: item.remark,
  is_active: item.is_active,
  product_type_id: item.product_type_id,
  product_type_name: item.product_type_name
});

export const pdProductBrandAPI = {
  listBrands: async (): Promise<PdProductBrandRecord[]> => {
    const res = await requestJson<PdApiResponse<PdProductBrandResponse[]> | PdProductBrandResponse[]>(
      '/api/pd/pd_product_setup_brand/brands',
      { method: 'GET' },
      'Failed to fetch product brands'
    );
    return unwrapPdRows(res).map(toPdProductBrandRecord);
  },

  getBrandById: async (id: number): Promise<PdProductBrandRecord> => {
    const rows = await pdProductBrandAPI.listBrands();
    const found = rows.find((item) => item.id === id);
    if (!found) {
      throw new Error('Failed to fetch product brand');
    }
    return found;
  },

  createBrand: async (payload: PdProductBrandUpsertPayload): Promise<PdProductBrandRecord> => {
    const res = await requestJson<PdApiResponse<PdProductBrandResponse> | PdProductBrandResponse>(
      '/api/pd/pd_product_setup_brand/brands',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create product brand'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create product brand');
    return toPdProductBrandRecord(row);
  },

  updateBrand: async (id: number, payload: PdProductBrandUpsertPayload): Promise<PdProductBrandRecord> => {
    const res = await requestJson<PdApiResponse<PdProductBrandResponse> | PdProductBrandResponse>(
      `/api/pd/pd_product_setup_brand/brands/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update product brand'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update product brand');
    return toPdProductBrandRecord(row);
  },

  deleteBrand: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_brand/brands/${id}`,
      { method: 'DELETE' },
      'Failed to delete product brand'
    );
  },
};
