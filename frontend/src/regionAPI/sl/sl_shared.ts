// RegionAPI: Shared module
// File: sl\sl_shared.ts
// Purpose: Common helper utilities for API communication and typed responses.

export interface SlApiResponse<T> {
  success?: boolean;
  status?: string;
  data?: T;
  message?: string | null;
}

export const unwrapSlRows = <T>(res: SlApiResponse<T[]> | T[]): T[] => {
  if (Array.isArray((res as SlApiResponse<T[]>)?.data)) {
    return (res as SlApiResponse<T[]>).data ?? [];
  }
  return Array.isArray(res) ? res : [];
};

export const unwrapSlRow = <T>(res: SlApiResponse<T> | T): T | undefined => {
  return ((res as SlApiResponse<T>)?.data ?? res) as T | undefined;
};

// โครงสร้าง lookup มาตรฐานของ backend sl
export interface SlLookupItem {
  id: number;
  name: string;
  code?: string;
}

export interface SlUpsertPayload {
  name: string;
  code?: string;
}
