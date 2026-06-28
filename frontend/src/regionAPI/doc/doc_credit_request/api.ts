import { apiClient } from '@/regionAPI/og/shared/apiClient';
import { unwrapRow, unwrapRows } from '@/regionAPI/og/shared';
import type {
  DocCreditRequestRecord,
  DocCreditRequestCreatePayload,
  DocCreditRequestUpdateStatusPayload,
} from './types';

const BASE = '/api/doc/credit-requests';

export const docCreditRequestAPI = {
  list: () =>
    apiClient.get<DocCreditRequestRecord[]>(BASE).then(unwrapRows),

  getById: (id: number) =>
    apiClient.get<DocCreditRequestRecord>(`${BASE}/${id}`).then(unwrapRow),

  create: (payload: DocCreditRequestCreatePayload) =>
    apiClient.post<{ creditRequestId: number; creditRequestNo: string }>(BASE, payload).then(unwrapRow),

  updateStatus: (id: number, payload: DocCreditRequestUpdateStatusPayload) =>
    apiClient.patch(`${BASE}/${id}/status`, payload),

  delete: (id: number) =>
    apiClient.delete(`${BASE}/${id}`),
};
