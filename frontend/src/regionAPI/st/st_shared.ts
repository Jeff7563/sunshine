// RegionAPI: Shared module
// File: st\st_shared.ts
// Purpose: Common helper utilities for API communication and typed responses.

export interface StApiResponse<T> {
  success?: boolean;
  status?: string;
  data?: T;
  message?: string | null;
}

export const unwrapStRows = <T>(res: StApiResponse<T[]> | T[]): T[] => {
  if (Array.isArray((res as StApiResponse<T[]>)?.data)) {
    return (res as StApiResponse<T[]>).data ?? [];
  }
  return Array.isArray(res) ? res : [];
};

export const unwrapStRow = <T>(res: StApiResponse<T> | T): T | undefined => {
  return ((res as StApiResponse<T>)?.data ?? res) as T | undefined;
};
