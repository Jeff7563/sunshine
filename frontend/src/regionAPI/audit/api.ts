import { requestJson } from '../shared';
import { unwrapRows, type ApiResponse } from '../og/shared';

export interface LoginHistorySummary {
  month: number;
  year: number;
  count: number;
}

export const auditAPI = {
  getLoginHistorySummary: async (): Promise<LoginHistorySummary[]> => {
    const res = await requestJson<ApiResponse<LoginHistorySummary[]> | LoginHistorySummary[]>('/api/audit/login-history-summary', { method: 'GET' }, 'Failed to fetch login history summary');
    return unwrapRows(res);
  },
};
