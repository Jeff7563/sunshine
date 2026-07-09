// RegionAPI: API layer
// File: doc\doc_img\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { API_URL, getHeaders, parseError, requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { CreateDocImageUpsertPayload, DocImageListQuery, DocImageRecord } from './types';

interface BackendDocImage {
  id: number;
  file_name: string;
  mime_type: string;
  file_size: number;
  owner_type?: string | null;
  owner_id?: string | null;
  created_at: string;
  content_url: string;
}

const toDocImageRecord = (item: BackendDocImage): DocImageRecord => ({
  doc_img_id: item.doc_img_id,
  fileName: item.file_name,
  mimeType: item.mime_type,
  fileSize: item.file_size,
  ownerType: item.owner_type,
  ownerId: item.owner_id,
  createdAt: item.created_at,
  contentUrl: item.content_url,
});

const buildQuery = (query?: DocImageListQuery): string => {
  if (!query) return '';
  const params = new URLSearchParams();
  if (query.owner_type) params.set('owner_type', query.owner_type);
  if (query.owner_id) params.set('owner_id', query.owner_id);
  const q = params.toString();
  return q ? `?${q}` : '';
};

export const docImageAPI = {
  listImages: async (query?: DocImageListQuery): Promise<DocImageRecord[]> => {
    const res = await requestJson<ApiResponse<BackendDocImage[]> | BackendDocImage[]>(
      `/api/doc/images${buildQuery(query)}`,
      { method: 'GET' },
      'Failed to fetch doc images'
    );
    return unwrapRows(res).map(toDocImageRecord);
  },

  getImage: async (id: number): Promise<DocImageRecord | undefined> => {
    const res = await requestJson<ApiResponse<BackendDocImage> | BackendDocImage>(
      `/api/doc/images/${id}`,
      { method: 'GET' },
      'Failed to fetch doc image'
    );
    const row = unwrapRow(res);
    return row ? toDocImageRecord(row) : undefined;
  },

  createImage: async (payload: CreateDocImagePayload): Promise<DocImageRecord> => {
    const res = await requestJson<ApiResponse<BackendDocImage> | BackendDocImage>(
      '/api/doc/images',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create doc image'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create doc image');
    return toDocImageRecord(row);
  },

  deleteImage: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/doc/images/${id}`,
      { method: 'DELETE' },
      'Failed to delete doc image'
    );
  },

  getImageContent: async (id: number): Promise<Blob> => {
    const res = await fetch(`${API_URL}/api/doc/images/${id}/content`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        ...getHeaders(),
      },
    });

    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to fetch image content'));
    }

    return await res.blob();
  },
};
