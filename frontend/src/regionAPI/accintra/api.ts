import { requestJson } from '../shared';
import { type ApiResponse } from '../og/shared';

export const accintraAPI = {
  syncIntraUsers: async (): Promise<number> => {
    const res = await requestJson<ApiResponse<number> | number>(
      '/api/accintra/sync-users',
      { method: 'POST' },
      'Failed to sync intra users'
    );
    // @ts-ignore
    return res?.data ?? res;
  },
};
