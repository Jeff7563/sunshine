import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { DocPurchaseRequestCreatePayload, DocPurchaseRequestRecord } from './types';

const ENDPOINT = '/api/doc/purchase-requests';

export const docPurchaseRequestAPI = {
  list: async (): Promise<DocPurchaseRequestRecord[]> => {
    const res = await requestJson<ApiResponse<DocPurchaseRequestRecord[]> | DocPurchaseRequestRecord[]>(
      ENDPOINT, { method: 'GET' }, 'Failed to fetch purchase requests'
    );
    return unwrapRows(res);
  },

  getById: async (id: number): Promise<DocPurchaseRequestRecord | null> => {
    const res = await requestJson<ApiResponse<DocPurchaseRequestRecord> | DocPurchaseRequestRecord>(
      `${ENDPOINT}/${id}`, { method: 'GET' }, 'Failed to fetch purchase request'
    );
    return unwrapRow(res) ?? null;
  },

  create: async (payload: DocPurchaseRequestCreatePayload): Promise<DocPurchaseRequestRecord> => {
    const res = await requestJson<ApiResponse<DocPurchaseRequestRecord> | DocPurchaseRequestRecord>(
      ENDPOINT, { method: 'POST', body: JSON.stringify(payload) }, 'Failed to create purchase request'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create purchase request');
    return row;
  },

  updateStatus: async (id: number, status: string): Promise<DocPurchaseRequestRecord> => {
    const res = await requestJson<ApiResponse<DocPurchaseRequestRecord> | DocPurchaseRequestRecord>(
      `${ENDPOINT}/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }, 'Failed to update status'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update status');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(`${ENDPOINT}/${id}`, { method: 'DELETE' }, 'Failed to delete purchase request');
  },
};
