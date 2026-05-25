// RegionAPI: API layer
// File: bk\bk_bank_company_type\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { BkBankCompanyTypeRecord, BkBankCompanyTypeUpsertPayload } from './types';

interface BackendBkBankCompanyType {
  id?: number;
  bank_company_type_code?: string;
  bank_company_type_name?: string;
  description?: string;
  is_active?: boolean;
}

const toBkBankCompanyTypeRecord = (item: BackendBkBankCompanyType): BkBankCompanyTypeRecord => ({
  id: item.id,
  bank_company_type_code: item.bank_company_type_code ?? '',
  bank_company_type_name: item.bank_company_type_name ?? '',
  description: item.description ?? '',
  is_active: item.is_active ?? true,
});

export const bkBankCompanyTypeAPI = {
  listBkBankCompanyType: async (): Promise<BkBankCompanyTypeRecord[]> => {
    const res = await requestJson<ApiResponse<BackendBkBankCompanyType[]> | BackendBkBankCompanyType[]>(
      '/api/bk-bank-company-type',
      { method: 'GET' },
      'Failed to fetch bk bank company type list'
    );

    return unwrapRows(res).map(toBkBankCompanyTypeRecord);
  },

  listActiveBkBankCompanyType: async (): Promise<BkBankCompanyTypeRecord[]> => {
    const res = await requestJson<ApiResponse<BackendBkBankCompanyType[]> | BackendBkBankCompanyType[]>(
      '/api/bk-bank-company-type/active',
      { method: 'GET' },
      'Failed to fetch active bk bank company type list'
    );

    return unwrapRows(res).map(toBkBankCompanyTypeRecord);
  },

  createBkBankCompanyType: async (
    payload: BkBankCompanyTypeUpsertPayload
  ): Promise<BkBankCompanyTypeRecord> => {
    const res = await requestJson<ApiResponse<BackendBkBankCompanyType> | BackendBkBankCompanyType>(
      '/api/bk-bank-company-type',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create bk bank company type'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create bk bank company type');
    return toBkBankCompanyTypeRecord(row);
  },

  updateBkBankCompanyType: async (
    id: number,
    payload: BkBankCompanyTypeUpsertPayload
  ): Promise<BkBankCompanyTypeRecord> => {
    const res = await requestJson<ApiResponse<BackendBkBankCompanyType> | BackendBkBankCompanyType>(
      `/api/bk-bank-company-type/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update bk bank company type'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update bk bank company type');
    return toBkBankCompanyTypeRecord(row);
  },

  deleteBkBankCompanyType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/bk-bank-company-type/${id}`,
      { method: 'DELETE' },
      'Failed to delete bk bank company type'
    );
  },

  restoreBkBankCompanyType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/bk-bank-company-type/${id}/restore`,
      { method: 'POST' },
      'Failed to restore bk bank company type'
    );
  },
};