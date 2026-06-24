// RegionAPI: API layer
// File: audit\api.ts
// Purpose: Call backend Audit endpoints and return typed data.

import { requestJson } from '../shared';
import { unwrapRows, type ApiResponse } from '../og/shared';
import type { AuditLoginHistory, AuditLoginHistorySummary, AuditLoginHistoryDailySummary, AuditLoginHistoryHourlySummary, AuditActionLog, CreateActionLogRequest } from './types';

export const auditAPI = {
  getLoginHistorySummary: async (userId?: number): Promise<AuditLoginHistorySummary[]> => {
    const url = userId ? `/api/audit/login-history-summary?user_id=${userId}` : '/api/audit/login-history-summary';
    const res = await requestJson<ApiResponse<AuditLoginHistorySummary[]> | AuditLoginHistorySummary[]>(url, { method: 'GET' }, 'Failed to fetch login history summary');
    return unwrapRows(res);
  },
  getLoginHistoryDailySummary: async (userId?: number): Promise<AuditLoginHistoryDailySummary[]> => {
    const url = userId ? `/api/audit/login-history-daily?user_id=${userId}` : '/api/audit/login-history-daily';
    const res = await requestJson<ApiResponse<AuditLoginHistoryDailySummary[]> | AuditLoginHistoryDailySummary[]>(url, { method: 'GET' }, 'Failed to fetch daily login history summary');
    return unwrapRows(res);
  },
  getLoginHistoryHourlySummary: async (userId?: number): Promise<AuditLoginHistoryHourlySummary[]> => {
    const url = userId ? `/api/audit/login-history-hourly?user_id=${userId}` : '/api/audit/login-history-hourly';
    const res = await requestJson<ApiResponse<AuditLoginHistoryHourlySummary[]> | AuditLoginHistoryHourlySummary[]>(url, { method: 'GET' }, 'Failed to fetch hourly login history summary');
    return unwrapRows(res);
  },
  getLoginHistory: async (limit = 50): Promise<AuditLoginHistory[]> => {
    const res = await requestJson<ApiResponse<AuditLoginHistory[]> | AuditLoginHistory[]>(`/api/audit/login-history?limit=${limit}`, { method: 'GET' }, 'Failed to fetch login history');
    return unwrapRows(res);
  },
  createActionLog: async (payload: CreateActionLogRequest): Promise<void> => {
    await requestJson('/api/audit/action-logs', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'application/json' },
    }, 'Failed to create action log');
  },
  getActionLogs: async (limit = 500): Promise<AuditActionLog[]> => {
    const res = await requestJson<ApiResponse<AuditActionLog[]> | AuditActionLog[]>(`/api/audit/action-logs?limit=${limit}`, { method: 'GET' }, 'Failed to fetch action logs');
    return unwrapRows(res);
  },
};
