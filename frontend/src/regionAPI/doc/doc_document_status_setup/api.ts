// RegionAPI: API layer
// File: doc\doc_document_status_setup\api.ts
// Purpose: Call backend endpoints for document status setup (table: doc_status_docs).

import { requestJson } from '../../shared';
import type { DocStatusDocRecord, DocStatusDocUpsertPayload } from './types';

interface ApiResponse<T> {
  success?: boolean;
  status?: string;
  data?: T;
  message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T => ((res as ApiResponse<T>)?.data ?? res) as T;

const ENDPOINT = '/api/doc-status-docs';

export const docStatusDocAPI = {
  list: async (): Promise<DocStatusDocRecord[]> => {
    const res = await requestJson<ApiResponse<DocStatusDocRecord[]> | DocStatusDocRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch document statuses'
    );
    return unwrap(res) ?? [];
  },
  create: async (payload: DocStatusDocUpsertPayload): Promise<DocStatusDocRecord> => {
    const res = await requestJson<ApiResponse<DocStatusDocRecord> | DocStatusDocRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create document status'
    );
    return unwrap(res);
  },
  update: async (id: number, payload: DocStatusDocUpsertPayload): Promise<DocStatusDocRecord> => {
    const res = await requestJson<ApiResponse<DocStatusDocRecord> | DocStatusDocRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update document status'
    );
    return unwrap(res);
  },
  delete: async (id: number): Promise<void> => {
    await requestJson(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete document status'
    );
  },
};
