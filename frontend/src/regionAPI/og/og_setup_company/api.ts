// RegionAPI: API layer
// File: og\og_setup_company\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../shared';
import type { OgSetupCompanyRecord, OgSetupCompanyUpsertPayload } from './types';

interface BackendOgSetupCompany {
	OgSetupCompanyId?: number;
	OgLicenseKey?: string;
	OgCompanyName?: string;
	OgAddressLine?: string;
	OgPhoneNumber?: string;
	OgTaxId?: string;
	OgEmail?: string;
}

const toOgSetupCompanyRecord = (item: BackendOgSetupCompany): OgSetupCompanyRecord => ({
	id: item.OgSetupCompanyId,
	license_key: item.OgLicenseKey ?? '',
	company_name: item.OgCompanyName ?? '',
	address_line: item.OgAddressLine ?? '',
	phone_number: item.OgPhoneNumber ?? '',
	tax_id: item.OgTaxId ?? '',
	email: item.OgEmail ?? '',
	is_active: true
});

const toOgSetupCompanyBackendPayload = (payload: OgSetupCompanyUpsertPayload) => ({
	OgLicenseKey: payload.license_key,
	OgCompanyName: payload.company_name,
	OgAddressLine: payload.address_line || '',
	OgPhoneNumber: payload.phone_number,
	OgTaxId: payload.tax_id || '',
	OgEmail: payload.email,
});

export const companySetupAPI = {
	listSetupCompany: async (): Promise<OgSetupCompanyRecord[]> => {
		const res = await requestJson<ApiResponse<BackendOgSetupCompany[]> | BackendOgSetupCompany[]>(
			'/api/og-setup-company',
			{ method: 'GET' },
			'Failed to fetch og setup company list'
		);
		return unwrapRows(res).map(toOgSetupCompanyRecord);
	},

	createSetupCompany: async (payload: OgSetupCompanyUpsertPayload): Promise<OgSetupCompanyRecord> => {
		const res = await requestJson<ApiResponse<BackendOgSetupCompany> | BackendOgSetupCompany>(
			'/api/og-setup-company',
			{
				method: 'POST',
				body: JSON.stringify(toOgSetupCompanyBackendPayload(payload)),
			},
			'Failed to create og setup company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to create company setup');
		return toOgSetupCompanyRecord(row);
	},

	updateSetupCompany: async (id: number, payload: OgSetupCompanyUpsertPayload): Promise<OgSetupCompanyRecord> => {
		const res = await requestJson<ApiResponse<BackendOgSetupCompany> | BackendOgSetupCompany>(
			`/api/og-setup-company/${id}`,
			{
				method: 'PUT',
				body: JSON.stringify(toOgSetupCompanyBackendPayload(payload)),
			},
			'Failed to update og setup company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to update company setup');
		return toOgSetupCompanyRecord(row);
	},

	deleteSetupCompany: async (id: number): Promise<void> => {
		await requestJson<unknown>(
			`/api/og-setup-company/${id}`,
			{ method: 'DELETE' },
			'Failed to delete og setup company'
		);
	},
};
