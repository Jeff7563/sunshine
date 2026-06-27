import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { DocPurposeRecord, DocPurposePayload } from './types';

export const docPurposeAPI = {
  list: async (): Promise<DocPurposeRecord[]> => {
    const res = await requestJson<ApiResponse<DocPurposeRecord[]> | DocPurposeRecord[]>(
      '/api/doc/purposes',
      { method: 'GET' },
      'Failed to fetch doc purposes'
    );
    return unwrapRows(res);
  },

  create: async (payload: DocPurposePayload): Promise<DocPurposeRecord> => {
    const res = await requestJson<ApiResponse<DocPurposeRecord> | DocPurposeRecord>(
      '/api/doc/purposes',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create doc purpose'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return row;
  },

  update: async (purposeId: number, payload: DocPurposePayload): Promise<DocPurposeRecord> => {
    const res = await requestJson<ApiResponse<DocPurposeRecord> | DocPurposeRecord>(
      `/api/doc/purposes/${purposeId}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update doc purpose'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return row;
  },

  delete: async (purposeId: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/doc/purposes/${purposeId}`,
      { method: 'DELETE' },
      'Failed to delete doc purpose'
    );
  },
};
