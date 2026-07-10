// RegionAPI: API layer
// File: og\og_company\api.ts
// Purpose: Call backend /api/og-company endpoints (for Setup Company Profile page).

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../shared';
import type { OgCompanyRecord, OgCompanyUpsertUpsertPayload } from './types';

interface BackendOgCompany {
	OgCompanyId?: number;
	PrefixId?: number;
	OgCompanyName?: string;
	OgAddressLine?: string;
	OgPhoneNumber?: string;
	OgTaxId?: string;
	OgEmail?: string;
	IsActive?: boolean;
}

const toOgCompanyRecord = (item: BackendOgCompany): OgCompanyRecord => ({
	company_os_id: item.OgCompanyId,
	prefix_id: item.PrefixId ?? undefined,
	company_os_name: item.OgCompanyName ?? '',
	address_line: item.OgAddressLine ?? '',
	phone_number: item.OgPhoneNumber ?? '',
	tax_id: item.OgTaxId ?? '',
	email: item.OgEmail ?? '',
	is_active: item.IsActive ?? true,
});

const toBackendPayload = (payload: OgCompanyUpsertUpsertPayload) => ({
	PrefixId: payload.prefix_id || null,
	OgCompanyName: payload.company_name,
	OgAddressLine: payload.address_line || '',
	OgPhoneNumber: payload.phone_number,
	OgTaxId: payload.tax_id || '',
	OgEmail: payload.email,
	IsActive: payload.is_active,
});

export const ogCompanyAPI = {
	list: async (): Promise<OgCompanyRecord[]> => {
		const res = await requestJson<ApiResponse<BackendOgCompany[]> | BackendOgCompany[]>(
			'/api/og-company',
			{ method: 'GET' },
			'Failed to fetch og company list'
		);
		return unwrapRows(res).map(toOgCompanyRecord);
	},

	create: async (payload: OgCompanyUpsertUpsertPayload): Promise<OgCompanyRecord> => {
		const res = await requestJson<ApiResponse<BackendOgCompany> | BackendOgCompany>(
			'/api/og-company',
			{
				method: 'POST',
				body: JSON.stringify(toBackendPayload(payload)),
			},
			'Failed to create og company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to create company');
		return toOgCompanyRecord(row);
	},

	update: async (id: number, payload: OgCompanyUpsertUpsertPayload): Promise<OgCompanyRecord> => {
		const res = await requestJson<ApiResponse<BackendOgCompany> | BackendOgCompany>(
			`/api/og-company/${id}`,
			{
				method: 'PUT',
				body: JSON.stringify(toBackendPayload(payload)),
			},
			'Failed to update og company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to update company');
		return toOgCompanyRecord(row);
	},

	delete: async (id: number): Promise<void> => {
		await requestJson<unknown>(
			`/api/og-company/${id}`,
			{ method: 'DELETE' },
			'Failed to delete og company'
		);
	},
};
