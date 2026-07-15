// RegionAPI: API layer
// File: pd\pd_product_type\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductTypeRecord, PdProductTypeUpsertPayload } from './types';

// backend ส่งชื่อ column จริงของ DB → map เป็น category_* + alias field
interface ProductTypeResponse {
  pd_product_type_id?: number;
  pd_product_type_code?: string;
  pd_product_type_name?: string;
  remark?: string;
  brand_id?: number | null;
  brand_name?: string;
  is_active?: boolean;
}
const toRecord = (r: ProductTypeResponse): PdProductTypeRecord => ({
  category_id: r.pd_product_type_id ?? 0,
  pd_product_type_id: r.pd_product_type_id ?? 0,
  category_code: r.pd_product_type_code ?? '',
  pd_product_type_code: r.pd_product_type_code ?? '',
  category_name: r.pd_product_type_name ?? '',
  pd_product_type_name: r.pd_product_type_name ?? '',
  remark: r.remark,
  brand_id: r.brand_id,
  brand_name: r.brand_name,
  is_active: r.is_active ?? true,
});

export const pdProductTypeAPI = {
  listProductTypes: async (): Promise<PdProductTypeRecord[]> => {
    const res = await requestJson<PdApiResponse<ProductTypeResponse[]> | ProductTypeResponse[]>(
      '/api/pd/pd_product_setup_product_type/product-types',
      { method: 'GET' },
      'Failed to fetch product types'
    );
    return unwrapPdRows(res).map(toRecord);
  },

  createProductType: async (payload: PdProductTypeUpsertPayload): Promise<PdProductTypeRecord> => {
    const res = await requestJson<PdApiResponse<ProductTypeResponse> | ProductTypeResponse>(
      '/api/pd/pd_product_setup_product_type/product-types',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create product type'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create product type');
    return toRecord(row);
  },

  updateProductType: async (id: number, payload: PdProductTypeUpsertPayload): Promise<PdProductTypeRecord> => {
    const res = await requestJson<PdApiResponse<ProductTypeResponse> | ProductTypeResponse>(
      `/api/pd/pd_product_setup_product_type/product-types/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update product type'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update product type');
    return toRecord(row);
  },

  deleteProductType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_product_type/product-types/${id}`,
      { method: 'DELETE' },
      'Failed to delete product type'
    );
  },
};
