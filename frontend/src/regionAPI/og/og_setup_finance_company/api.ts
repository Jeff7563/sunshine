// RegionAPI: API layer
// File: og\og_setup_finance_company\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../shared';
import type { OgSetupFinanceCompanyRecord, OgSetupFinanceCompanyUpsertUpsertPayload } from './types';

interface BackendOgSetupFinanceCompany {
  OgSetupFinanceCompanyId?: number;
  OgCompanyCode?: string;
  OgCompanyName?: string;
  OgAddressLine1?: string;
  OgAddressLine2?: string;
  OgPhoneNumber?: string;
  OgEmail?: string;
  OgommitionRate?: string;
  OgDebtor_account_code?: string;
  Ogtax_id?: string;
  Ogtype_company?: string;
  OgBranchNo?: string;
  Ogfix_term_years_actual?: number;
  Ogfix_term_years?: number;
}

const toOgSetupFinanceCompanyRecord = (
  item: BackendOgSetupFinanceCompany
): OgSetupFinanceCompanyRecord => ({
  og_setup_finance_company_id: item.OgSetupFinanceCompanyId,
  company_code: item.OgCompanyCode ?? '',
  company_name: item.OgCompanyName ?? '',
  address_line1: item.OgAddressLine1 ?? '',
  address_line2: item.OgAddressLine2 ?? '',
  phone: item.OgPhoneNumber ?? '',
  email: item.OgEmail ?? '',
  commition_rate: item.OgommitionRate ?? '',
  debtor_account_code: item.OgDebtor_account_code ?? '',
  tax_id: item.Ogtax_id ?? '',
  type_company: item.Ogtype_company ?? '',
  branch_no: item.OgBranchNo,
  fix_term_years_actual: item.Ogfix_term_years_actual,
  fix_term_years: item.Ogfix_term_years,
});

const toOgSetupFinanceCompanyBackendPayload = (payload: OgSetupFinanceCompanyUpsertUpsertPayload) => ({
  OgSetupFinanceCompanyId: payload.id ?? 0,
  OgCompanyCode: payload.company_code,
  OgCompanyName: payload.company_name,
  OgAddressLine1: payload.address_line1,
  OgAddressLine2: payload.address_line2 || '',
  OgPhoneNumber: payload.phone,
  OgEmail: payload.email,
  OgommitionRate: payload.commition_rate || '',
  OgDebtor_account_code: payload.debtor_account_code || '',
  Ogtax_id: payload.tax_id || '',
  Ogtype_company: payload.type_company,
  OgBranchNo: payload.branch_no || '',
  Ogfix_term_years_actual: payload.fix_term_years_actual ?? null,
  Ogfix_term_years: payload.fix_term_years ?? null,
});

export const financeCompanySetupAPI = {
  listSetupFinanceCompany: async (): Promise<OgSetupFinanceCompanyRecord[]> => {
    const res = await requestJson<
      ApiResponse<BackendOgSetupFinanceCompany[]> | BackendOgSetupFinanceCompany[]
    >('/api/og-setup-finance-company', { method: 'GET' }, 'Failed to fetch og setup finance company list');

    return unwrapRows(res).map(toOgSetupFinanceCompanyRecord);
  },

  createSetupFinanceCompany: async (
    payload: OgSetupFinanceCompanyUpsertUpsertPayload
  ): Promise<OgSetupFinanceCompanyRecord> => {
    const res = await requestJson<
      ApiResponse<BackendOgSetupFinanceCompany> | BackendOgSetupFinanceCompany
    >(
      '/api/og-setup-finance-company',
      {
        method: 'POST',
        body: JSON.stringify(toOgSetupFinanceCompanyBackendPayload(payload)),
      },
      'Failed to create og setup finance company'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create finance company setup');
    return toOgSetupFinanceCompanyRecord(row);
  },

  updateSetupFinanceCompany: async (
    id: number,
    payload: OgSetupFinanceCompanyUpsertUpsertPayload
  ): Promise<OgSetupFinanceCompanyRecord> => {
    const res = await requestJson<
      ApiResponse<BackendOgSetupFinanceCompany> | BackendOgSetupFinanceCompany
    >(
      `/api/og-setup-finance-company/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(toOgSetupFinanceCompanyBackendPayload(payload)),
      },
      'Failed to update og setup finance company'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update finance company setup');
    return toOgSetupFinanceCompanyRecord(row);
  },

  deleteSetupFinanceCompany: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/og-setup-finance-company/${id}`,
      { method: 'DELETE' },
      'Failed to delete og setup finance company'
    );
  },
};
