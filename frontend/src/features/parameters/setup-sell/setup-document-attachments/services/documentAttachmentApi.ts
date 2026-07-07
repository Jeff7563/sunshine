import type { DocumentAttachmentFormData, DocumentAttachmentResult } from '../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';
const ENDPOINT = `${API_URL}/setup-sell/document-attachments`;

export const documentAttachmentApi = {
  getAll: async (): Promise<DocumentAttachmentResult[]> => {
    const res = await fetch(ENDPOINT, { headers: getHeaders() });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch document attachments'));
    return res.json() as Promise<DocumentAttachmentResult[]>;
  },

  create: async (data: DocumentAttachmentFormData): Promise<DocumentAttachmentResult> => {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create document attachment'));
    return res.json() as Promise<DocumentAttachmentResult>;
  },

  update: async (id: number, data: DocumentAttachmentFormData): Promise<DocumentAttachmentResult> => {
    const res = await fetch(`${ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update document attachment'));
    return res.json() as Promise<DocumentAttachmentResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete document attachment'));
  },
};


