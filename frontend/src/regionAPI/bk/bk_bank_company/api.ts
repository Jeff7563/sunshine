// RegionAPI: API layer
// File: bk\bk_bank_company\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { BkBankCompanyRecord, BkBankCompanyUpsertPayload } from './types';

interface BackendBkBankCompany {
  id?: number;
  bank_company_os_id?: number;
  bank_company_type_id?: number;
  bank_company_code?: string;
  bank_company_type_code?: string;
  bank_company_name?: string;
  bank_company_type_name?: string;
  description?: string;
  is_active?: boolean;
}

const toBkBankCompanyRecord = (item: BackendBkBankCompany): BkBankCompanyRecord => ({
  id: item.id ?? item.bank_company_os_id ?? item.bank_company_type_id ?? 0,
  bank_company_code: item.bank_company_code ?? item.bank_company_type_code ?? '',
  bank_company_name: item.bank_company_name ?? item.bank_company_type_name ?? '',
  description: item.description ?? '',
  is_active: item.is_active ?? true,
});

export const BkBankCompanyAPI = {
  listBkBankCompany: async (): Promise<BkBankCompanyRecord[]> => {
    const res = await requestJson<ApiResponse<BackendBkBankCompany[]> | BackendBkBankCompany[]>(
      '/api/bk-bank-company',
      { method: 'GET' },
      'Failed to fetch bk bank company type list'
    );

    return unwrapRows(res).map(toBkBankCompanyRecord);
  },

  listActiveBkBankCompany: async (): Promise<BkBankCompanyRecord[]> => {
    const res = await requestJson<ApiResponse<BackendBkBankCompany[]> | BackendBkBankCompany[]>(
      '/api/bk-bank-company/active',
      { method: 'GET' },
      'Failed to fetch active bk bank company type list'
    );

    return unwrapRows(res).map(toBkBankCompanyRecord);
  },

  createBkBankCompany: async (
    payload: BkBankCompanyUpsertPayload
  ): Promise<BkBankCompanyRecord> => {
    const res = await requestJson<ApiResponse<BackendBkBankCompany> | BackendBkBankCompany>(
      '/api/bk-bank-company',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create bk bank company type'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create bk bank company type');
    return toBkBankCompanyRecord(row);
  },

  updateBkBankCompany: async (
    id: number,
    payload: BkBankCompanyUpsertPayload
  ): Promise<BkBankCompanyRecord> => {
    const res = await requestJson<ApiResponse<BackendBkBankCompany> | BackendBkBankCompany>(
      `/api/bk-bank-company/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update bk bank company type'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update bk bank company type');
    return toBkBankCompanyRecord(row);
  },

  deleteBkBankCompany: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/bk-bank-company/${id}`,
      { method: 'DELETE' },
      'Failed to delete bk bank company type'
    );
  },

  restoreBkBankCompany: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/bk-bank-company/${id}/restore`,
      { method: 'POST' },
      'Failed to restore bk bank company type'
    );
  },
};
