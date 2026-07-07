export type UserStatus = 'viewing' | 'editing' | 'saving' | 'approving';

export interface PresenceUser {
  id: string;
  name: string;
  status: UserStatus;
  updated_at: number;
  avatar_color: string;
  employee_code?: string;
  display_name?: string;
  company_name?: string;
  department_name?: string;
}

export interface PresenceHeartbeatRequest {
  page_key: string;
  status: UserStatus;
  avatar_color: string;
  employee_code?: string;
  display_name?: string;
  name?: string;
}

export interface PresenceLeaveRequest {
  page_key: string;
}
