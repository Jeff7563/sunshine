export interface HeartbeatUpsertPayload {
  page_key: string;
  status: string;
  avatar_color: string;
  employee_code?: string;
  display_name?: string;
  name?: string;
}

export type HeartbeatRequest = HeartbeatUpsertPayload;

export interface LeaveUpsertPayload {
  page_key: string;
}

export type LeaveRequest = LeaveUpsertPayload;

export interface PresenceUser {
  display_name?: string;
  employee_code?: string;
  id: string;
  name: string;
  status: string;
  updated_at: number;
  avatar_color: string;
  company_os_name?: string;
  department_name?: string;
}




export type PresenceLeaveRequest = LeaveUpsertPayload;
export type UserStatus = 'viewing' | 'editing' | 'saving' | 'approving';
