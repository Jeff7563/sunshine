// RegionAPI: API layer
// File: th\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../shared';
import type { ThGeography, ThProvince, ThAmphure, ThDistrict, ThTambon } from './types';

interface ApiResponse<T> {
	success?: boolean;
	status?: string;
	data?: T;
	message?: string | null;
}

const unwrapData = <T>(res: ApiResponse<T> | T): T => {
	return ((res as ApiResponse<T>)?.data ?? res) as T;
};

export const thGeographyAPI = {
	listGeographies: async (): Promise<ThGeography[]> => {
		const res = await requestJson<ApiResponse<ThGeography[]> | ThGeography[]>(
			'/api/th/geographies',
			{ method: 'GET' },
			'Failed to fetch Thai geographies'
		);
		return unwrapData(res) ?? [];
	},

	listProvinces: async (geographyId?: number): Promise<ThProvince[]> => {
		const query = geographyId ? `?geography_id=${geographyId}` : '';
		const res = await requestJson<ApiResponse<ThProvince[]> | ThProvince[]>(
			`/api/th/provinces${query}`,
			{ method: 'GET' },
			'Failed to fetch Thai provinces'
		);
		return unwrapData(res) ?? [];
	},

	listAmphures: async (provinceId?: number): Promise<ThAmphure[]> => {
		const query = provinceId ? `?province_id=${provinceId}` : '';
		const res = await requestJson<ApiResponse<ThAmphure[]> | ThAmphure[]>(
			`/api/th/amphures${query}`,
			{ method: 'GET' },
			'Failed to fetch Thai amphures'
		);
		return unwrapData(res) ?? [];
	},

	listDistricts: async (amphureId?: number): Promise<ThDistrict[]> => {
		const query = amphureId ? `?amphure_id=${amphureId}` : '';
		const res = await requestJson<ApiResponse<ThDistrict[]> | ThDistrict[]>(
			`/api/th/districts${query}`,
			{ method: 'GET' },
			'Failed to fetch Thai districts'
		);
		return unwrapData(res) ?? [];
	},

	listTambons: async (params?: { province_id?: number; amphure_id?: number; q?: string }): Promise<ThTambon[]> => {
		const searchParams = new URLSearchParams();
		if (params?.province_id) searchParams.append('province_id', String(params.province_id));
		if (params?.amphure_id) searchParams.append('amphure_id', String(params.amphure_id));
		if (params?.q) searchParams.append('q', params.q);
		const queryString = searchParams.toString();
		const query = queryString ? `?${queryString}` : '';

		const res = await requestJson<ApiResponse<ThTambon[]> | ThTambon[]>(
			`/api/th/tambons${query}`,
			{ method: 'GET' },
			'Failed to fetch Thai tambons'
		);
		return unwrapData(res) ?? [];
	},
};
