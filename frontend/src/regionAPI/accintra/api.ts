import { requestJson } from '../shared';
import { type ApiResponse } from '../og/shared';

export const accintraAPI = {
  listIntraUsers: async (): Promise<any[]> => {
    const res = await requestJson<ApiResponse<any[]> | any[]>(
      '/api/accintra/sync-users',
      { method: 'GET' },
      'Failed to fetch intra users'
    );
    return Array.isArray(res) ? res : res?.data ?? [];
  },
};
