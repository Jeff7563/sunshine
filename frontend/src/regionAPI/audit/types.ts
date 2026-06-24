// RegionAPI: Type definitions
// File: audit\types.ts
// Purpose: Define request/response contracts and frontend data models for the Audit module.

export interface AuditLoginHistory {
  id: number;
  user_id: number | null;
  company_os_id: number | null;
  username: string;
  ip_address: string | null;
  status: string;
  user_agent: string | null;
  created_at: string;
}

export interface AuditLoginHistorySummary {
  month: number;
  year: number;
  count: number;
}

export interface AuditLoginHistoryDailySummary {
  day: number;
  month: number;
  year: number;
  count: number;
}

export interface AuditLoginHistoryHourlySummary {
  hour: number;
  day: number;
  month: number;
  year: number;
  count: number;
}
