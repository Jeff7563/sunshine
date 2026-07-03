// RegionAPI: Shared module
// File: shared/apiResponse.ts
// Purpose: Common API response envelope and unwrap helpers.

export interface ApiResponse<T> {
  success?: boolean;
  status?: string;
  data?: T;
  message?: string | null;
}

export const unwrapRows = <T>(res: ApiResponse<T[]> | T[]): T[] => {
  if (Array.isArray((res as ApiResponse<T[]>)?.data)) {
    return (res as ApiResponse<T[]>)?.data ?? [];
  }
  return Array.isArray(res) ? res : [];
};

export const unwrapRow = <T>(res: ApiResponse<T> | T): T | undefined => {
  return ((res as ApiResponse<T>)?.data ?? res) as T | undefined;
};
