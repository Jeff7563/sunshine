import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import { getThaiNowParts } from '@/utils/core/format';
import type { DocSetDocumentPrefixRecord, DocSetDocumentPrefixUpsertPayload } from './types';

// dateOrder: 'ymd' (default, เดิม เช่น 2569-07-10) หรือ 'dmy' (10-07-2569)
export const generateDocNo = (
  existingCodes: string[],
  branchCode: string,
  docCode: string,
  dateOrder: 'ymd' | 'dmy' = 'ymd',
): string => {
  const { year, month, day } = getThaiNowParts();
  const datePart = dateOrder === 'dmy'
    ? `${day}${month}${year}`
    : `${year}${month}${day}`;
  const prefix = `${docCode}${branchCode || 'XX'}${datePart}`;
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const used = new Set(existingCodes.filter(Boolean));
  const seqs = existingCodes
    .map((code) => { const m = code.match(new RegExp(`^${escaped}(\\d+)$`)); return m ? Number(m[1]) : 0; })
    .filter((seq) => Number.isFinite(seq));
  let nextSeq = (seqs.length ? Math.max(...seqs) : 0) + 1;
  let candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  while (used.has(candidate)) { nextSeq += 1; candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`; }
  return candidate;
};

interface ItemResponse {
  prefix_id: number;
  group_name: string;
  doc_name: string;
  doc_code: string;
  purpose?: string;
  description?: string;
  is_active: boolean;
}

const toRecord = (item: ItemResponse): DocSetDocumentPrefixRecord => ({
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
    const res = await requestJson<ApiResponse<ItemResponse> | ItemResponse>(
      `/api/doc/document-prefixes/by-purpose/${purpose}`,
      { method: 'GET' },
      `ไม่พบ prefix สำหรับ '${purpose}' กรุณาตั้งค่าที่ Prefix Doc OS ก่อน`
    );
    const row = unwrapRow(res);
    if (!row) throw new Error(`ไม่พบ prefix สำหรับ '${purpose}'`);
    return toRecord(row);
  },
  list: async (): Promise<DocSetDocumentPrefixRecord[]> => {
    const res = await requestJson<ApiResponse<ItemResponse[]> | ItemResponse[]>(
      '/api/doc/document-prefixes',
      { method: 'GET' },
      'Failed to fetch document prefixes'
    );
    return unwrapRows(res).map(toRecord);
  },

  create: async (payload: DocSetDocumentPrefixUpsertPayload): Promise<DocSetDocumentPrefixRecord> => {
    const res = await requestJson<ApiResponse<ItemResponse> | ItemResponse>(
      '/api/doc/document-prefixes',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create document prefix'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toRecord(row);
  },

  update: async (id: number, payload: DocSetDocumentPrefixUpsertPayload): Promise<DocSetDocumentPrefixRecord> => {
    const res = await requestJson<ApiResponse<ItemResponse> | ItemResponse>(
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
