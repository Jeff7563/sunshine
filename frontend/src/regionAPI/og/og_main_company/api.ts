// RegionAPI: API layer
// File: og\og_main_company\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../shared';
import type { OgMainCompanyRecord, OgMainCompanyUpsertPayload } from './types';

// ตรงกับ backend OgMainCompanyResponse ที่ serialize เป็น PascalCase (serde rename)
interface OgMainCompanyResponse {
	OgMainCompanyId: number;
	OgCompanyName: string;
	OgAddressLine: string | null;
	OgPhoneNumber: string | null;
	OgTaxId: string | null;
	OgEmail: string | null;
	OgLicenseKey: string | null;
}

const toOgMainCompanyRecord = (item: OgMainCompanyResponse): OgMainCompanyRecord => ({
	id: item.OgMainCompanyId,
	og_main_company_id: item.OgMainCompanyId,
	company_os_id: item.OgMainCompanyId,
	company_os_name: item.OgCompanyName,
	company_name: item.OgCompanyName,
	address_line: item.OgAddressLine ?? '',
	phone_number: item.OgPhoneNumber ?? '',
	tax_id: item.OgTaxId ?? '',
	email: item.OgEmail ?? '',
	license_key: item.OgLicenseKey ?? '',
	License_Key: item.OgLicenseKey ?? '',
});

const toOgMainCompanyRequest = (payload: OgMainCompanyUpsertPayload) => ({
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
		const res = await requestJson<ApiResponse<OgMainCompanyResponse[]> | OgMainCompanyResponse[]>(
			'/api/og_main_company/all',
			{ method: 'GET' },
			'Failed to fetch og setup company list'
		);
		return unwrapRows(res).map(toOgMainCompanyRecord);
	},

	createSetupCompany: async (payload: OgMainCompanyUpsertPayload): Promise<OgMainCompanyRecord> => {
		const res = await requestJson<ApiResponse<OgMainCompanyResponse> | OgMainCompanyResponse>(
			'/api/og_main_company',
			{
				method: 'POST',
				body: JSON.stringify(toOgMainCompanyRequest(payload)),
			},
			'Failed to create og setup company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to create company setup');
		return toOgMainCompanyRecord(row);
	},

	updateSetupCompany: async (id: number, payload: OgMainCompanyUpsertPayload): Promise<OgMainCompanyRecord> => {
		const res = await requestJson<ApiResponse<OgMainCompanyResponse> | OgMainCompanyResponse>(
			`/api/og_main_company/${id}`,
			{
				method: 'PUT',
				body: JSON.stringify(toOgMainCompanyRequest(payload)),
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
