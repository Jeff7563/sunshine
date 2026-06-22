// RegionAPI: API layer
// File: audit\api.ts
// Purpose: Call backend Audit endpoints and return typed data.

import { requestJson } from '../shared';
import { unwrapRows, type ApiResponse } from '../og/shared';
import type { AuditLoginHistory, AuditLoginHistorySummary } from './types';

export const auditAPI = {
  getLoginHistorySummary: async (): Promise<AuditLoginHistorySummary[]> => {
    const res = await requestJson<ApiResponse<AuditLoginHistorySummary[]> | AuditLoginHistorySummary[]>('/api/audit/login-history-summary', { method: 'GET' }, 'Failed to fetch login history summary');
    return unwrapRows(res);
  },
  getLoginHistory: async (limit = 50): Promise<AuditLoginHistory[]> => {
    const res = await requestJson<ApiResponse<AuditLoginHistory[]> | AuditLoginHistory[]>(`/api/audit/login-history?limit=${limit}`, { method: 'GET' }, 'Failed to fetch login history');
    return unwrapRows(res);
  },
};
