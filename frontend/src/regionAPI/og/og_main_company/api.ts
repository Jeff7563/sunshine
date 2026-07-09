// RegionAPI: API layer
// File: og\og_main_company\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../shared';
import type { OgMainCompanyRecord, OgMainCompanyUpsertUpsertPayload } from './types';

interface BackendOgMainCompany {
	company_os_id?: number;
	company_os_name?: string;
	company_name?: string;
	address_line?: string;
	phone_number?: string;
	tax_id?: string;
	email?: string;
	license_key?: string;
	License_Key?: string;
}

const toOgMainCompanyRecord = (item: BackendOgMainCompany): OgMainCompanyRecord => ({
	id: item.company_os_id,
	og_main_company_id: item.company_os_id,
	company_os_id: item.company_os_id,
	company_os_name: item.company_os_name ?? '',
	company_name: item.company_os_name ?? item.company_name ?? '',
	address_line: item.address_line ?? '',
	phone_number: item.phone_number ?? '',
	tax_id: item.tax_id ?? '',
	email: item.email ?? '',
	license_key: item.license_key ?? item.License_Key ?? '',
	License_Key: item.license_key ?? item.License_Key ?? '',
});

const toOgMainCompanyBackendPayload = (payload: OgMainCompanyUpsertUpsertPayload) => ({
	company_os_name: payload.company_name ?? payload.company_os_name ?? '',
	address_line: payload.address_line || '',
	phone_number: payload.phone_number ?? '',
	tax_id: payload.tax_id || '',
	email: payload.email ?? '',
	license_key: payload.License_Key ?? payload.license_key ?? '',
});

export const companySetupAPI = {
	// list ทุกบริษัทในระบบ (สำหรับแท็บบริษัทลิขสิทธิ์ของ DevOps — ไม่ filter ตาม company scope)
	listSetupCompany: async (): Promise<OgMainCompanyRecord[]> => {
		const res = await requestJson<ApiResponse<BackendOgMainCompany[]> | BackendOgMainCompany[]>(
			'/api/og_main_company/all',
			{ method: 'GET' },
			'Failed to fetch og setup company list'
		);
		return unwrapRows(res).map(toOgMainCompanyRecord);
	},

	createSetupCompany: async (payload: OgMainCompanyUpsertUpsertPayload): Promise<OgMainCompanyRecord> => {
		const res = await requestJson<ApiResponse<BackendOgMainCompany> | BackendOgMainCompany>(
			'/api/og_main_company',
			{
				method: 'POST',
				body: JSON.stringify(toOgMainCompanyBackendPayload(payload)),
			},
			'Failed to create og setup company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to create company setup');
		return toOgMainCompanyRecord(row);
	},

	updateSetupCompany: async (id: number, payload: OgMainCompanyUpsertUpsertPayload): Promise<OgMainCompanyRecord> => {
		const res = await requestJson<ApiResponse<BackendOgMainCompany> | BackendOgMainCompany>(
			`/api/og_main_company/${id}`,
			{
				method: 'PUT',
				body: JSON.stringify(toOgMainCompanyBackendPayload(payload)),
			},
			'Failed to update og setup company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to update company setup');
		return toOgMainCompanyRecord(row);
	},

	deleteSetupCompany: async (id: number): Promise<void> => {
		await requestJson<unknown>(
			`/api/og_main_company/${id}`,
			{ method: 'DELETE' },
			'Failed to delete og setup company'
		);
	},
};
