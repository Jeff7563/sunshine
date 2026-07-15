// RegionAPI: API layer
// File: pd\pd_product_price\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.
//
// Endpoints: /api/pd/pd_product_setup_price/prices

import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type {
  PdProductPriceApprovalStatus,
  PdProductPriceCashSection,
  PdProductPriceFinanceSection,
  PdProductPriceInsuranceSection,
  PdProductPriceRecord,
  PdProductPriceUpsertPayload,
} from './types';

type PdProductPriceApiRow = {
  price_id: number;
  product_type_id?: number | null;
  brand_id?: number | null;
  model_id?: number | null;
  design_style_id?: number | null;
  retail_price_inc_vat?: number | null;
  remark?: string;
  is_active?: boolean | null;
  approval_status?: PdProductPriceApprovalStatus;
  cash?: PdProductPriceCashSection;
  finance?: PdProductPriceFinanceSection;
  insurance?: PdProductPriceInsuranceSection;
};

const normalizeRecord = (row: PdProductPriceApiRow): PdProductPriceRecord => ({
  price_id: row.price_id,
  product_type_id: row.product_type_id ?? null,
  brand_id: row.brand_id ?? null,
  model_id: row.model_id ?? null,
  design_style_id: row.design_style_id ?? null,
  retail_price_inc_vat: row.retail_price_inc_vat ?? null,
  remark: row.remark ?? '',
  is_active: row.is_active ?? null,
  approval_status: row.approval_status,
  cash: row.cash,
  finance: row.finance,
  insurance: row.insurance,
});

const toApiBody = (payload: PdProductPriceUpsertPayload) => ({
  product_type_id: payload.product_type_id,
  brand_id: payload.brand_id,
  model_id: payload.model_id,
  design_style_id: payload.design_style_id,
  retail_price_inc_vat: payload.retail_price_inc_vat,
  remark: payload.remark,
  is_active: payload.is_active,
  approval_status: payload.approval_status,
  cash: payload.cash,
  finance: payload.finance,
  insurance: payload.insurance,
});

export const pdProductPriceAPI = {
  listPrices: async (): Promise<PdProductPriceRecord[]> => {
    const res = await requestJson<PdApiResponse<PdProductPriceApiRow[]> | PdProductPriceApiRow[]>(
      '/api/pd/pd_product_setup_price/prices',
      { method: 'GET' },
      'Failed to fetch product prices'
    );
    return unwrapPdRows(res).map(normalizeRecord);
  },

  createPrice: async (payload: PdProductPriceUpsertPayload): Promise<PdProductPriceRecord> => {
    const res = await requestJson<PdApiResponse<PdProductPriceApiRow> | PdProductPriceApiRow>(
      '/api/pd/pd_product_setup_price/prices',
      {
        method: 'POST',
        body: JSON.stringify(toApiBody(payload)),
      },
      'Failed to create product price'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create product price');
    return normalizeRecord(row);
  },

  updatePrice: async (id: number, payload: PdProductPriceUpsertPayload): Promise<PdProductPriceRecord> => {
    const res = await requestJson<PdApiResponse<PdProductPriceApiRow> | PdProductPriceApiRow>(
      `/api/pd/pd_product_setup_price/prices/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(toApiBody(payload)),
      },
      'Failed to update product price'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update product price');
    return normalizeRecord(row);
  },

  deletePrice: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_price/prices/${id}`,
      { method: 'DELETE' },
      'Failed to delete product price'
    );
  },
};
