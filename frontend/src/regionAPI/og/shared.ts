// RegionAPI: Shared module
// File: og\shared.ts
// Purpose: Common helper utilities for API communication and typed responses.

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
