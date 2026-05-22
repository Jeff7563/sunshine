// RegionAPI: API layer
// File: og\og_vendor_company\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../shared';
import type { OgVendorCompanyRecord, OgVendorCompanyUpsertPayload } from './types';

interface BackendOgVendorCompany {
	vendor_id: number;
	vendor_name: string;
	address?: string;
	phone_no?: string;
	email?: string;
	credit_term_days?: number;
	vendor_type: string; // 'COMPANY' | 'PERSON'
	account_code?: string;
	customer_ref_id?: string;
	tax_id?: string;
	org_type?: string; // 'HQ' | 'BRANCH'
	branch_no?: string;
	default_payment_method?: string; // 'CASH' | 'TRANSFER' | 'CHEQUE' | 'CREDIT'
	remark?: string;
	is_active: boolean;
}

const toOgVendorCompanyRecord = (item: BackendOgVendorCompany): OgVendorCompanyRecord => {
	let vendorType: 'goods' | 'service' | 'goods_service' = 'goods';
	if (item.vendor_type === 'PERSON') {
		vendorType = 'service';
	}
	const orgType = item.org_type === 'BRANCH' ? 'branch' : 'head-office';
	const paymentMethod = (item.default_payment_method || 'cash').toLowerCase() as 'cash' | 'transfer' | 'cheque' | 'credit';

	return {
		id: item.vendor_id,
		vendor_id: item.vendor_id,
		vendor_name: item.vendor_name,
		address: item.address || '',
		phone_no: item.phone_no || '',
		email: item.email || '',
		credit_term_days: item.credit_term_days || 0,
		vendor_type: vendorType,
		account_code: item.account_code || '',
		customer_ref_id: item.customer_ref_id || '',
		tax_id: item.tax_id || '',
		org_type: orgType,
		branch_no: item.branch_no || '',
		default_payment_method: paymentMethod,
		remark: item.remark || '',
		is_active: item.is_active,
	};
};

const toOgVendorCompanyBackendPayload = (payload: OgVendorCompanyUpsertPayload) => {
	const vendorType = payload.vendor_type === 'service' ? 'PERSON' : 'COMPANY';
	const orgType = payload.org_type === 'branch' ? 'BRANCH' : 'HQ';
	const paymentMethod = (payload.default_payment_method || 'cash').toUpperCase();

	return {
		vendor_name: payload.vendor_name,
		address: payload.address || '',
		phone_no: payload.phone_no || '',
		email: payload.email || '',
		credit_term_days: payload.credit_term_days || 0,
		vendor_type: vendorType,
		account_code: payload.account_code || '',
		customer_ref_id: payload.customer_ref_id || '',
		tax_id: payload.tax_id || '',
		org_type: orgType,
		branch_no: payload.branch_no || '',
		default_payment_method: paymentMethod,
		remark: payload.remark || '',
		is_active: payload.is_active,
	};
};

export const vendorCompanyAPI = {
	listVendorCompany: async (): Promise<OgVendorCompanyRecord[]> => {
		const res = await requestJson<ApiResponse<BackendOgVendorCompany[]> | BackendOgVendorCompany[]>(
			'/company/vendors',
			{ method: 'GET' },
			'Failed to fetch og vendor company list'
		);
		return unwrapRows(res).map(toOgVendorCompanyRecord);
	},

	createVendorCompany: async (payload: OgVendorCompanyUpsertPayload): Promise<OgVendorCompanyRecord> => {
		const res = await requestJson<ApiResponse<BackendOgVendorCompany> | BackendOgVendorCompany>(
			'/company/vendors',
			{
				method: 'POST',
				body: JSON.stringify(toOgVendorCompanyBackendPayload(payload)),
			},
			'Failed to create og vendor company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to create og vendor company');
		return toOgVendorCompanyRecord(row);
	},

	updateVendorCompany: async (id: number, payload: OgVendorCompanyUpsertPayload): Promise<OgVendorCompanyRecord> => {
		const res = await requestJson<ApiResponse<BackendOgVendorCompany> | BackendOgVendorCompany>(
			`/company/vendors/${id}`,
			{
				method: 'PUT',
				body: JSON.stringify(toOgVendorCompanyBackendPayload(payload)),
			},
			'Failed to update og vendor company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to update og vendor company');
		return toOgVendorCompanyRecord(row);
	},

	deleteVendorCompany: async (id: number): Promise<void> => {
		await requestJson<unknown>(
			`/company/vendors/${id}`,
			{ method: 'DELETE' },
			'Failed to delete og vendor company'
		);
	},
};
