// RegionAPI: API layer
// File: pd\pd_product_unit_item\api.ts

import { requestJson } from '../../shared';
import type { PdApiResponse } from '../pd_shared';
import type { PdProductUnitItem, PdProductUnitItemUpsertPayload } from './types';

const unwrap = <T>(res: PdApiResponse<T> | T): T =>
    ((res as PdApiResponse<T>)?.data ?? res) as T;

const BASE = '/api/pd-product-unit-items';

export const pdProductUnitItemAPI = {
    list: async (): Promise<PdProductUnitItem[]> => {
        const res = await requestJson<PdApiResponse<PdProductUnitItem[]> | PdProductUnitItem[]>(
            BASE,
            { method: 'GET' },
            'Failed to fetch unit items'
        );
        return (unwrap(res) as PdProductUnitItem[]) ?? [];
    },

    create: async (payload: PdProductUnitItemUpsertPayload): Promise<PdProductUnitItem> => {
        const res = await requestJson<PdApiResponse<PdProductUnitItem> | PdProductUnitItem>(
            BASE,
            { method: 'POST', body: JSON.stringify(payload) },
            'Failed to create unit item'
        );
        const row = unwrap(res);
        if (!row) throw new Error('Failed to create unit item');
        return row as PdProductUnitItem;
    },

    update: async (id: number, payload: PdProductUnitItemUpsertPayload): Promise<PdProductUnitItem> => {
        const res = await requestJson<PdApiResponse<PdProductUnitItem> | PdProductUnitItem>(
            `${BASE}/${id}`,
            { method: 'PUT', body: JSON.stringify(payload) },
            'Failed to update unit item'
        );
        const row = unwrap(res);
        if (!row) throw new Error('Failed to update unit item');
        return row as PdProductUnitItem;
    },

    delete: async (id: number): Promise<void> => {
        await requestJson<unknown>(
            `${BASE}/${id}`,
            { method: 'DELETE' },
            'Failed to delete unit item'
        );
    },
};
