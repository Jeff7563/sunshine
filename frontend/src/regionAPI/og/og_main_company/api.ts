// RegionAPI: API layer
// File: og\og_main_company\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../shared';
import type { OgMainCompanyRecord, OgMainCompanyUpsertPayload } from './types';

interface BackendOgMainCompany {
	OgMainCompanyId?: number;
	OgCompanyName?: string;
	OgAddressLine?: string;
	OgPhoneNumber?: string;
	OgTaxId?: string;
	OgEmail?: string;
	OgLicenseKey?: string;
}

const toOgMainCompanyRecord = (item: BackendOgMainCompany): OgMainCompanyRecord => ({
	id: item.OgMainCompanyId,
	company_name: item.OgCompanyName ?? '',
	address_line: item.OgAddressLine ?? '',
	phone_number: item.OgPhoneNumber ?? '',
	tax_id: item.OgTaxId ?? '',
	email: item.OgEmail ?? '',
	License_Key: item.OgLicenseKey ?? '',
});

const toOgMainCompanyBackendPayload = (payload: OgMainCompanyUpsertPayload) => ({
	OgCompanyName: payload.company_name,
	OgAddressLine: payload.address_line || '',
	OgPhoneNumber: payload.phone_number,
	OgTaxId: payload.tax_id || '',
	OgEmail: payload.email,
	OgLicenseKey: payload.License_Key || '',
});

export const companySetupAPI = {
	listSetupCompany: async (): Promise<OgMainCompanyRecord[]> => {
		const res = await requestJson<ApiResponse<BackendOgMainCompany[]> | BackendOgMainCompany[]>(
			'/api/og-main-company',
			{ method: 'GET' },
			'Failed to fetch og setup company list'
		);
		return unwrapRows(res).map(toOgMainCompanyRecord);
	},

	createSetupCompany: async (payload: OgMainCompanyUpsertPayload): Promise<OgMainCompanyRecord> => {
		const res = await requestJson<ApiResponse<BackendOgMainCompany> | BackendOgMainCompany>(
			'/api/og-main-company',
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

	updateSetupCompany: async (id: number, payload: OgMainCompanyUpsertPayload): Promise<OgMainCompanyRecord> => {
		const res = await requestJson<ApiResponse<BackendOgMainCompany> | BackendOgMainCompany>(
			`/api/og-main-company/${id}`,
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
			`/api/og-main-company/${id}`,
			{ method: 'DELETE' },
			'Failed to delete og setup company'
		);
	},
};
