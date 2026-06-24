import { requestJson } from '../../shared';
import { unwrapRows, type ApiResponse } from '../../og/shared';
import type { AuditActionLog, CreateActionLogRequest } from './types';

export const auditActionLogAPI = {

  createActionLog: async (payload: CreateActionLogRequest): Promise<void> => {
    await requestJson('/api/audit/action-logs', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'application/json' },
    }, 'Failed to create action log');
  },

  getActionLogs: async (params?: { limit?: number, module_name?: string, action_type?: string, start_date?: string, end_date?: string, performed_by?: string }): Promise<AuditActionLog[]> => {
    const q = new URLSearchParams();
    if (params?.limit) q.append('limit', params.limit.toString());
    if (params?.module_name) q.append('module_name', params.module_name);
    if (params?.action_type) q.append('action_type', params.action_type);
    if (params?.start_date) q.append('start_date', params.start_date);
    if (params?.end_date) q.append('end_date', params.end_date);
    if (params?.performed_by) q.append('performed_by', params.performed_by);
    
    const res = await requestJson<ApiResponse<AuditActionLog[]> | AuditActionLog[]>(`/api/audit/action-logs?${q.toString()}`, { method: 'GET' }, 'Failed to fetch action logs');
    return unwrapRows(res);
  },
};
