import type { DocumentAttachmentFormData, DocumentAttachmentResult } from '../types';
import { API_URL, getHeaders, throwIfNotOk } from '@/regionAPI/pd';
const ENDPOINT = `${API_URL}/setup-sell/document-attachments`;

export const documentAttachmentApi = {
  getAll: async (): Promise<DocumentAttachmentResult[]> => {
    const res = await fetch(ENDPOINT, { headers: getHeaders() });
    await throwIfNotOk(res, res.url, 'Failed to fetch document attachments');
    return res.json() as Promise<DocumentAttachmentResult[]>;
  },

  create: async (data: DocumentAttachmentFormData): Promise<DocumentAttachmentResult> => {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    await throwIfNotOk(res, res.url, 'Failed to create document attachment');
    return res.json() as Promise<DocumentAttachmentResult>;
  },

  update: async (id: number, data: DocumentAttachmentFormData): Promise<DocumentAttachmentResult> => {
    const res = await fetch(`${ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    await throwIfNotOk(res, res.url, 'Failed to update document attachment');
    return res.json() as Promise<DocumentAttachmentResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await throwIfNotOk(res, res.url, 'Failed to delete document attachment');
  },
};


