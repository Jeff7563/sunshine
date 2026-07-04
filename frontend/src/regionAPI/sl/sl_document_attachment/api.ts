import { requestJson } from '../../shared';
import { type SlApiResponse, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { SlDocumentAttachmentFormData, SlDocumentAttachmentRecord } from './types';

const ENDPOINT = '/setup-sell/document-attachments';

export const slDocumentAttachmentAPI = {
  getAll: async (): Promise<SlDocumentAttachmentRecord[]> => {
    const res = await requestJson<SlApiResponse<SlDocumentAttachmentRecord[]> | SlDocumentAttachmentRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch document attachments',
    );
    return unwrapSlRows(res);
  },

  create: async (data: SlDocumentAttachmentFormData): Promise<SlDocumentAttachmentRecord> => {
    const res = await requestJson<SlApiResponse<SlDocumentAttachmentRecord> | SlDocumentAttachmentRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(data) },
      'Failed to create document attachments',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to create document attachments');
    return row;
  },

  update: async (id: number, data: SlDocumentAttachmentFormData): Promise<SlDocumentAttachmentRecord> => {
    const res = await requestJson<SlApiResponse<SlDocumentAttachmentRecord> | SlDocumentAttachmentRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      'Failed to update document attachments',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('Failed to update document attachments');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete document attachments',
    );
  },
};

export { slDocumentAttachmentAPI as documentAttachmentApi };
