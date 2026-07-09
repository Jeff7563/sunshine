import { ProductUnitItemRecord } from '@/regionAPI/pd/pd_product_unit_item/types';
// RegionAPI: API layer
// File: pd\pd_product_unit_item\api.ts

import { requestJson } from '../../shared';
import type { PdApiResponse } from '../pd_shared';
import type { ProductUnitItem, ProductUnitItemUpsertPayload } from './types';

const unwrap = <T>(res: PdApiResponse<T> | T): T =>
    ((res as PdApiResponse<T>)?.data ?? res) as T;

const BASE = '/api/pd-product-unit-items';

export const pdProductUnitItemAPI = {
    list: async (): Promise<ProductUnitItemRecord[]> => {
        const res = await requestJson<PdApiResponse<ProductUnitItemRecord[]> | ProductUnitItemRecord[]>(
            BASE,
            { method: 'GET' },
            'Failed to fetch unit items'
        );
        return (unwrap(res) as ProductUnitItemRecord[]) ?? [];
    },

    create: async (payload: ProductUnitItemUpsertPayload): Promise<ProductUnitItemRecord> => {
        const res = await requestJson<PdApiResponse<ProductUnitItemRecord> | ProductUnitItemRecord>(
            BASE,
            { method: 'POST', body: JSON.stringify(payload) },
            'Failed to create unit item'
        );
        const row = unwrap(res);
        if (!row) throw new Error('Failed to create unit item');
        return row as ProductUnitItemRecord;
    },

    update: async (id: number, payload: ProductUnitItemUpsertPayload): Promise<ProductUnitItemRecord> => {
        const res = await requestJson<PdApiResponse<ProductUnitItemRecord> | ProductUnitItemRecord>(
            `${BASE}/${id}`,
            { method: 'PUT', body: JSON.stringify(payload) },
            'Failed to update unit item'
        );
        const row = unwrap(res);
        if (!row) throw new Error('Failed to update unit item');
        return row as ProductUnitItemRecord;
    },

    delete: async (id: number): Promise<void> => {
        await requestJson<unknown>(
            `${BASE}/${id}`,
            { method: 'DELETE' },
            'Failed to delete unit item'
        );
    },
};
