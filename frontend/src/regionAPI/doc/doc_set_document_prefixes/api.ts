import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { DocSetDocumentPrefixRecord, DocSetDocumentPrefixPayload } from './types';

interface BackendItem {
  prefix_id: number;
  group_name: string;
  doc_name: string;
  doc_code: string;
  purpose?: string;
  description?: string;
  is_active: boolean;
}

const toRecord = (item: BackendItem): DocSetDocumentPrefixRecord => ({
  prefix_id: item.prefix_id,
  group_name: item.group_name,
  doc_name: item.doc_name,
  doc_code: item.doc_code,
  purpose: item.purpose,
  description: item.description,
  is_active: item.is_active,
});

export const docSetDocumentPrefixAPI = {
  getByPurpose: async (purpose: string): Promise<DocSetDocumentPrefixRecord> => {
    const res = await requestJson<ApiResponse<BackendItem> | BackendItem>(
      `/api/doc/document-prefixes/by-purpose/${purpose}`,
      { method: 'GET' },
      `ไม่พบ prefix สำหรับ '${purpose}' กรุณาตั้งค่าที่ Prefix Doc OS ก่อน`
    );
    const row = unwrapRow(res);
    if (!row) throw new Error(`ไม่พบ prefix สำหรับ '${purpose}'`);
    return toRecord(row);
  },
  list: async (): Promise<DocSetDocumentPrefixRecord[]> => {
    const res = await requestJson<ApiResponse<BackendItem[]> | BackendItem[]>(
      '/api/doc/document-prefixes',
      { method: 'GET' },
      'Failed to fetch document prefixes'
    );
    return unwrapRows(res).map(toRecord);
  },

  create: async (payload: DocSetDocumentPrefixPayload): Promise<DocSetDocumentPrefixRecord> => {
    const res = await requestJson<ApiResponse<BackendItem> | BackendItem>(
      '/api/doc/document-prefixes',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create document prefix'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toRecord(row);
  },

  update: async (id: number, payload: DocSetDocumentPrefixPayload): Promise<DocSetDocumentPrefixRecord> => {
    const res = await requestJson<ApiResponse<BackendItem> | BackendItem>(
      `/api/doc/document-prefixes/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update document prefix'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toRecord(row);
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/doc/document-prefixes/${id}`,
      { method: 'DELETE' },
      'Failed to delete document prefix'
    );
  },
};
