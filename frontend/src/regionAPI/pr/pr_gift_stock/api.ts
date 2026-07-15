import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type {
  GiftStockApiPayload,
  GiftStockApiResponse,
  GiftStockFormData,
  GiftStockItem,
} from './types';

const toPaymentType = (value: string): 'down' | 'installment' =>
  value === 'installment' ? 'installment' : 'down';

const toItem = (row: GiftStockApiResponse): GiftStockItem => ({
  freebie_id: row.pr_gift_stock_id,
  freebie_code: row.pr_gift_stock_code,
  freebie_name: row.pr_gift_stock_name,
  quantity: row.quantity,
  payment_type: toPaymentType(row.payment_type),
  unit_id: row.pd_product_unit_item_id ?? null,
  unit_name: null,
  is_active: row.is_active,
  isActive: row.is_active,
});

const toPayload = (form: GiftStockFormData): GiftStockApiPayload => ({
  pr_gift_stock_code: form.freebie_code,
  pr_gift_stock_name: form.freebie_name,
  quantity: form.quantity === '' ? 0 : form.quantity,
  pd_product_unit_item_id: form.unit_id ?? null,
  payment_type: form.payment_type,
  is_active: form.is_active,
});

const BASE = '/api/pr-gift-stock';

export const prGiftStockAPI = {
  list: async (): Promise<GiftStockItem[]> => {
    const res = await requestJson<ApiResponse<GiftStockApiResponse[]> | GiftStockApiResponse[]>(
      BASE,
      { method: 'GET' },
      'Failed to fetch gift stock list',
    );

    return unwrapRows(res).map(toItem);
  },

  create: async (payload: GiftStockFormData): Promise<GiftStockItem> => {
    const res = await requestJson<ApiResponse<GiftStockApiResponse> | GiftStockApiResponse>(
      BASE,
      {
        method: 'POST',
        body: JSON.stringify(toPayload(payload)),
      },
      'Failed to create gift stock',
      { redirectOnError: false },
    );

    const row = unwrapRow(res);
    if (!row) {
      throw new Error('Failed to create gift stock');
    }

    return toItem(row);
  },

  update: async (id: number, payload: GiftStockFormData): Promise<GiftStockItem> => {
    const res = await requestJson<ApiResponse<GiftStockApiResponse> | GiftStockApiResponse>(
      `${BASE}/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(toPayload(payload)),
      },
      'Failed to update gift stock',
      { redirectOnError: false },
    );

    const row = unwrapRow(res);
    if (!row) {
      throw new Error('Failed to update gift stock');
    }

    return toItem(row);
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${BASE}/${id}`,
      { method: 'DELETE' },
      'Failed to delete gift stock',
      { redirectOnError: false },
    );
  },
};
