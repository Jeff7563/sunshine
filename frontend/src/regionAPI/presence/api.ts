import { requestJson } from '../shared';
import { unwrapRows, unwrapRow, type ApiResponse } from '../og/shared';
import type { PresenceHeartbeatRequest, PresenceLeaveRequest, PresenceUser } from './types';

export const presenceAPI = {
  heartbeat: async (data: PresenceHeartbeatRequest): Promise<PresenceUser[]> => {
    const res = await requestJson<ApiResponse<PresenceUser[]> | PresenceUser[]>('/api/presence/heartbeat', {
      method: 'POST',
      body: JSON.stringify(data),
    }, 'Failed to send presence heartbeat');
    return unwrapRows(res);
  },

  leave: async (data: PresenceLeaveRequest): Promise<void> => {
    // We use keepalive for leave so it fires even if the tab is closing
    await fetch('/api/presence/leave', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
      keepalive: true,
    }).catch(console.error);
  },

  getGlobalActive: async (): Promise<Record<string, PresenceUser[]>> => {
    const res = await requestJson<ApiResponse<Record<string, PresenceUser[]>> | Record<string, PresenceUser[]>>('/api/presence/global', {
      method: 'GET',
    }, 'Failed to fetch global presence');
    return unwrapRow(res) || {};
  }
};

// Helper to get auth header synchronously for fetch keepalive
function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('token');
  if (token) return { Authorization: `Bearer ${token}` };
  return {};
}
