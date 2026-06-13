// RegionAPI: API layer
// File: wbst\web_setting\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
// แก้ไข Path จาก '../shared' เป็น '../../og/shared' เพราะไฟล์ Helpers สำหรับแกะข้อมูล ApiResponse ถูกเก็บไว้ที่นั่น (แก้บั๊ก Vite หาไฟล์ไม่เจอ)
import { unwrapRows, type ApiResponse } from '../../og/shared';
import type { 
  WebSettingListParams, 
  WebSettingRecord, 
  CreateWebSettingRequest, 
  UpdateWebSettingRequest 
} from './types';

const buildQueryString = (params?: WebSettingListParams): string => {
  const query = new URLSearchParams();
  if (params?.search) query.set('search', params.search);
  return query.toString();
};

export const webSettingAPI = {
  list: async (params?: WebSettingListParams): Promise<WebSettingRecord[]> => {
    const qs = buildQueryString(params);
    const res = await requestJson<ApiResponse<WebSettingRecord[]> | WebSettingRecord[]>(
      `/api/web-setting?${qs}`,
      { method: 'GET' },
      'Failed to fetch web setting list'
    );
    return unwrapRows(res);
  },

  getById: async (id: number): Promise<WebSettingRecord> => {
    const res = await requestJson<ApiResponse<WebSettingRecord>>(
      `/api/web-setting/${id}`,
      { method: 'GET' },
      'Failed to fetch web setting'
    );
    return (res as any).data ?? res;
  },

  create: async (data: CreateWebSettingRequest): Promise<number> => {
    const res = await requestJson<ApiResponse<number>>(
      `/api/web-setting`,
      { 
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      },
      'Failed to create web setting'
    );
    return (res as any).data ?? res;
  },

  update: async (id: number, data: UpdateWebSettingRequest): Promise<boolean> => {
    const res = await requestJson<ApiResponse<boolean>>(
      `/api/web-setting/${id}`,
      { 
        method: 'PUT',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      },
      'Failed to update web setting'
    );
    return (res as any).data ?? res;
  },

  delete: async (id: number): Promise<boolean> => {
    const res = await requestJson<ApiResponse<boolean>>(
      `/api/web-setting/${id}`,
      { method: 'DELETE' },
      'Failed to delete web setting'
    );
    return (res as any).data ?? res;
  }
};
