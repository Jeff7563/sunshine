// RegionAPI: API layer
// File: pd\pd_product_price\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.
//
// --- Backend contract mapping (ชั่วคราว) ---
// Endpoints: /api/pd/pd_product_setup_price/prices
//
// GET  — backend ส่ง color_id: number | null ต่อแถว → frontend แปลงเป็น number[]
// POST — frontend รับ color_id: number[] แล้ววน POST ทีละสี (body ยังเป็น color_id: number)
// PUT  — ใช้เฉพาะ color_id[0] (แก้ไข 1 record = 1 สี)
//
// Field names ตรงกับ backend: design_style_id, cost_price_ex_vat, retail_price_inc_vat

import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductPriceRecord, PdProductPriceUpsertPayload } from './types';

/** รูปแบบ row จริงจาก backend ก่อน normalize */
type PdProductPriceApiRow = Omit<PdProductPriceRecord, 'color_id'> & {
  color_id: number | number[] | null;
};

/** แปลง color_id จาก API (ตัวเลขเดียว) → array สำหรับ frontend */
const normalizeColorId = (colorId: number | number[] | null | undefined): number[] => {
  if (colorId == null) return [];
  return Array.isArray(colorId) ? colorId : [colorId];
};

const normalizeRecord = (row: PdProductPriceApiRow): PdProductPriceRecord => ({
  ...row,
  color_id: normalizeColorId(row.color_id),
});

/** แปลง payload ฝั่ง frontend → body ที่ backend รับ (color_id เป็นตัวเลขเดียว) */
const toApiBody = (payload: PdProductPriceUpsertPayload, colorId: number | null) => ({
  product_type_id: payload.product_type_id,
  condition_id: payload.condition_id,
  brand_id: payload.brand_id,
  model_id: payload.model_id,
  design_style_id: payload.design_style_id,
  color_id: colorId,
  size_id: payload.size_id,
  grade_id: payload.grade_id,
  cost_price_ex_vat: payload.cost_price_ex_vat,
  retail_price_inc_vat: payload.retail_price_inc_vat,
  remark: payload.remark,
  is_active: payload.is_active,
  approval_status: payload.approval_status,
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

  /** 1 payload หลายสี → หลาย POST (1 price record ต่อ 1 สี) */
  createPrice: async (payload: PdProductPriceUpsertPayload): Promise<PdProductPriceRecord[]> => {
    const isDraft = payload.approval_status === 'draft';
    const colorIdsToCreate: (number | null)[] =
      payload.color_id.length > 0
        ? payload.color_id
        : isDraft
          ? [null]
          : [];

    if (colorIdsToCreate.length === 0) {
      throw new Error('color_id is required');
    }

    const results: PdProductPriceRecord[] = [];

    for (const colorId of colorIdsToCreate) {
      const res = await requestJson<PdApiResponse<PdProductPriceApiRow> | PdProductPriceApiRow>(
        '/api/pd/pd_product_setup_price/prices',
        {
          method: 'POST',
          body: JSON.stringify(toApiBody(payload, colorId)),
        },
        'Failed to create product price'
      );
      const row = unwrapPdRow(res);
      if (!row) throw new Error('Failed to create product price');
      results.push(normalizeRecord(row));
    }

    return results;
  },

  /** แก้ไข 1 record — ส่งเฉพาะ color_id[0] ไป backend */
  updatePrice: async (id: number, payload: PdProductPriceUpsertPayload): Promise<PdProductPriceRecord> => {
    const colorId = payload.color_id[0] ?? null;
    const res = await requestJson<PdApiResponse<PdProductPriceApiRow> | PdProductPriceApiRow>(
      `/api/pd/pd_product_setup_price/prices/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(toApiBody(payload, colorId)),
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
