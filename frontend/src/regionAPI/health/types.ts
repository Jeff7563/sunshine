// RegionAPI: Type definitions
// File: health\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface DbHealthStatus {
  postgres: boolean;
  intra_mysql: boolean;
  department_mysql: boolean;
}

export interface ReaderServiceStatus {
  url: string;
  reachable: boolean;
  httpStatus?: number | null;
  message: string;
}

export interface ThaiIdCardInfo {
  idCard: string;
  prefix: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: string;
  gender: string;
  address: string;
  issueDate: string;
  expiryDate: string;
}

export interface ThaiIdScannerWebhookPayload {
  cid: string;
  th_prefix?: string;
  th_first_name?: string;
  th_last_name?: string;
  dob?: string;
  address_full?: string;
  issue_date?: string;
  expire_date?: string;
}
