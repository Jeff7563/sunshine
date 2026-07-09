import { DocCreditRequestUpsertPayload } from '@/regionAPI/doc/doc_credit_request/types';
import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type {
  DocCreditRequest,
  DocCreditRequestCollateral,
  DocCreditRequestUpdateStatusPayload,
} from './types';

const BASE = '/api/doc/credit-requests';

export const docCreditRequestAPI = {
  list: async (): Promise<DocCreditRequestUpsertPayload[]> => {
    const res = await requestJson<ApiResponse<DocCreditRequestUpsertPayload[]> | DocCreditRequestUpsertPayload[]>(
      BASE, { method: 'GET' }, 'Failed to fetch credit requests'
    );
    return unwrapRows(res);
  },

  getById: async (id: number): Promise<DocCreditRequestUpsertPayload | undefined> => {
    const res = await requestJson<ApiResponse<DocCreditRequestUpsertPayload> | DocCreditRequestUpsertPayload>(
      `${BASE}/${id}`, { method: 'GET' }, 'Failed to fetch credit request'
    );
    return unwrapRow(res);
  },

  create: async (payload: DocCreditRequestCreatePayload): Promise<{ creditRequestId: number; creditRequestNo: string } | undefined> => {
    const res = await requestJson<ApiResponse<{ creditRequestId: number; creditRequestNo: string }>>(
      BASE,
      { method: 'POST', body: JSON.stringify(payload), headers: { 'Content-Type': 'application/json' } },
      'Failed to create credit request'
    );
    return unwrapRow(res);
  },

  updateStatus: async (id: number, payload: DocCreditRequestUpdateStatusPayload): Promise<void> => {
    await requestJson<unknown>(
      `${BASE}/${id}/status`,
      { method: 'PATCH', body: JSON.stringify(payload), headers: { 'Content-Type': 'application/json' } },
      'Failed to update credit request status'
    );
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${BASE}/${id}`, { method: 'DELETE' }, 'Failed to delete credit request'
    );
  },
};
