import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type {
  DocQuotationCreatePayload,
  DocQuotationRecord,
  DocQuotationUpdateStatusPayload,
} from './types';

const ENDPOINT = '/api/doc/quotations';

export const docQuotationAPI = {
  list: async (): Promise<DocQuotationRecord[]> => {
    const res = await requestJson<ApiResponse<DocQuotationRecord[]> | DocQuotationRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch quotations'
    );
    return unwrapRows(res);
  },

  getById: async (id: number): Promise<DocQuotationRecord | null> => {
    const res = await requestJson<ApiResponse<DocQuotationRecord> | DocQuotationRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'GET' },
      'Failed to fetch quotation'
    );
    return unwrapRow(res) ?? null;
  },

  create: async (payload: DocQuotationCreatePayload): Promise<DocQuotationRecord> => {
    const res = await requestJson<ApiResponse<DocQuotationRecord> | DocQuotationRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create quotation'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create quotation');
    return row;
  },

  updateStatus: async (id: number, payload: DocQuotationUpdateStatusPayload): Promise<DocQuotationRecord> => {
    const res = await requestJson<ApiResponse<DocQuotationRecord> | DocQuotationRecord>(
      `${ENDPOINT}/${id}/status`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      'Failed to update quotation status'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update quotation status');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete quotation'
    );
  },
};
