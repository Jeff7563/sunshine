// RegionAPI: API layer
// File: og\og_vendor_company\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../shared';
import type { OgVendorCompanyRecord, OgVendorCompanyUpsertPayload } from './types';

// ตรงกับ backend OgVendorCompanyResponse
interface OgVendorCompanyResponse {
	vendor_id: number;
	vendor_code: string;
	og_prefixes_company_id: number | null;
	vendor_name: string;
	address: string;
	phone_no: string;
	email: string;
	credit_term_days: number;
	vendor_type: string; // 'COMPANY' | 'PERSON'
	account_code: string;
	customer_ref_id: number | null;
	tax_id: string;
	org_type: string; // 'HQ' | 'BRANCH'
	branch_no: string;
	default_payment_method: string; // 'CASH' | 'TRANSFER' | 'CHEQUE' | 'CREDIT'
	remark: string;
	is_active: boolean;
	bk_bank_company_id: number | null;
	bank_account_no: string;
	bank_account_name: string;
	bank_branch: string;
	og_vendor_company_types_id: number | null;
	typesell: string[];
}

const toOgVendorCompanyRecord = (item: OgVendorCompanyResponse): OgVendorCompanyRecord => {
	const vendorType: 'company' | 'individual' = item.vendor_type === 'PERSON' ? 'individual' : 'company';
	const orgType = item.org_type === 'BRANCH' ? 'branch' : 'head-office';
	const paymentMethod = item.default_payment_method || 'CASH';

	return {
		id: item.vendor_id,
		vendor_id: item.vendor_id,
		vendor_code: item.vendor_code,
		prefix_id: item.og_prefixes_company_id ?? undefined,
		vendor_name: item.vendor_name,
		address: item.address || '',
		phone_no: item.phone_no || '',
		email: item.email || '',
		credit_term_days: item.credit_term_days || 0,
		vendor_type: vendorType,
		account_code: item.account_code || '',
		customer_ref_id: item.customer_ref_id ?? undefined,
		tax_id: item.tax_id || '',
		org_type: orgType,
		branch_no: item.branch_no || '',
		default_payment_method: paymentMethod,
		remark: item.remark || '',
		is_active: item.is_active,
		bank_id: item.bk_bank_company_id ?? undefined,
		bank_account_no: item.bank_account_no || '',
		bank_account_name: item.bank_account_name || '',
		bank_branch: item.bank_branch || '',
		og_vendor_company_types_id: item.og_vendor_company_types_id ?? undefined,
		typesell: item.typesell || [],
	};
};

const toOgVendorCompanyRequest = (payload: OgVendorCompanyUpsertPayload) => {
	const vendorType = payload.vendor_type === 'individual' ? 'PERSON' : 'COMPANY';
	const orgType = payload.org_type === 'branch' ? 'BRANCH' : 'HQ';
	const paymentMethod = payload.default_payment_method || 'CASH';

	return {
		og_prefixes_company_id: payload.prefix_id ?? null,
		vendor_name: payload.vendor_name,
		address: payload.address || '',
		phone_no: payload.phone_no || '',
		email: payload.email || '',
		credit_term_days: payload.credit_term_days || 0,
		vendor_type: vendorType,
		account_code: payload.account_code || '',
		customer_ref_id: payload.customer_ref_id ?? null,
		tax_id: payload.tax_id || '',
		org_type: orgType,
		branch_no: payload.branch_no || '',
		default_payment_method: paymentMethod,
		remark: payload.remark || '',
		is_active: payload.is_active,
		bk_bank_company_id: payload.bank_id ?? null,
		bank_account_no: payload.bank_account_no || '',
		bank_account_name: payload.bank_account_name || '',
		bank_branch: payload.bank_branch || '',
		og_vendor_company_types_id: payload.og_vendor_company_types_id ?? null,
		typesell: payload.typesell || [],
	};
};

export const vendorCompanyAPI = {
	listVendorCompany: async (): Promise<OgVendorCompanyRecord[]> => {
		const res = await requestJson<ApiResponse<OgVendorCompanyResponse[]> | OgVendorCompanyResponse[]>(
			'/api/og-vendor-company',
			{ method: 'GET' },
			'Failed to fetch og vendor company list'
		);
		return unwrapRows(res).map(toOgVendorCompanyRecord);
	},

	createVendorCompany: async (payload: OgVendorCompanyUpsertPayload): Promise<OgVendorCompanyRecord> => {
		const res = await requestJson<ApiResponse<OgVendorCompanyResponse> | OgVendorCompanyResponse>(
			'/api/og-vendor-company',
			{
				method: 'POST',
				body: JSON.stringify(toOgVendorCompanyRequest(payload)),
			},
			'Failed to create og vendor company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to create og vendor company');
		return toOgVendorCompanyRecord(row);
	},

	updateVendorCompany: async (id: number, payload: OgVendorCompanyUpsertPayload): Promise<OgVendorCompanyRecord> => {
		const res = await requestJson<ApiResponse<OgVendorCompanyResponse> | OgVendorCompanyResponse>(
			`/api/og-vendor-company/${id}`,
			{
				method: 'PUT',
				body: JSON.stringify(toOgVendorCompanyRequest(payload)),
			},
			'Failed to update og vendor company'
		);
		const row = unwrapRow(res);
		if (!row) throw new Error('Failed to update og vendor company');
		return toOgVendorCompanyRecord(row);
	},

	deleteVendorCompany: async (id: number): Promise<void> => {
		await requestJson<unknown>(
			`/api/og-vendor-company/${id}`,
			{ method: 'DELETE' },
			'Failed to delete og vendor company'
		);
	},
};
