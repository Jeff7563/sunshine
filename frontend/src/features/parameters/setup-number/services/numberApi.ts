import type { DocumentCode, DocumentCodesByTab, TabId } from '../types';
import { normalizeDocumentCode } from '../utils/validation';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const numberApi = {
  getAllByTab: async (): Promise<DocumentCodesByTab> => {
    const res = await fetch(`${API_URL}/setup-number/document-codes`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch document codes');
    return res.json();
  },

  saveTab: async (tabId: TabId, items: DocumentCode[]): Promise<void> => {
    const res = await fetch(`${API_URL}/setup-number/document-codes/${tabId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({
        items: items.map((item) => ({
          ...item,
          code: normalizeDocumentCode(item.code),
        })),
      }),
    });
    if (!res.ok) throw new Error('Failed to save document codes');
  },

  clearAll: async (): Promise<void> => {
    const res = await fetch(`${API_URL}/setup-number/document-codes`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to clear document codes');
  },
};

export default numberApi;
