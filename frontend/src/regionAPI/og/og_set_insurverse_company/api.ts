// RegionAPI: API layer
// File: og\og_set_insurverse_company\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../shared';
import type { OgSetInsurverseCompanyRecord, OgSetInsurverseCompanyUpsertPayload } from './types';

export const insurverseCompanyAPI = {
	listSetInsurverseCompany: async (): Promise<OgSetInsurverseCompanyRecord[]> => {
		const res = await requestJson<ApiResponse<OgSetInsurverseCompanyRecord[]> | OgSetInsurverseCompanyRecord[]>(
			'/api/og-set-insurverse-company',
			{ method: 'GET' },
			'Failed to fetch og set insurverse company list'
		);
		return unwrapRows(res);
	},

	createSetInsurverseCompany: async (payload: OgSetInsurverseCompanyUpsertPayload): Promise<OgSetInsurverseCompanyRecord> => {
		const res = await requestJson<ApiResponse<OgSetInsurverseCompanyRecord> | OgSetInsurverseCompanyRecord>(
			'/api/og-set-insurverse-company',
			{
				method: 'POST',
				body: JSON.stringify(payload),
			},
			'Failed to create og set insurverse company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to create og set insurverse company');
		return row;
	},

	updateSetInsurverseCompany: async (id: number, payload: OgSetInsurverseCompanyUpsertPayload): Promise<OgSetInsurverseCompanyRecord> => {
		const res = await requestJson<ApiResponse<OgSetInsurverseCompanyRecord> | OgSetInsurverseCompanyRecord>(
			`/api/og-set-insurverse-company/${id}`,
			{
				method: 'PUT',
				body: JSON.stringify(payload),
			},
			'Failed to update og set insurverse company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to update og set insurverse company');
		return row;
	},

	deleteSetInsurverseCompany: async (id: number): Promise<void> => {
		await requestJson<unknown>(
			`/api/og-set-insurverse-company/${id}`,
			{ method: 'DELETE' },
			'Failed to delete og set insurverse company'
		);
	},
};
