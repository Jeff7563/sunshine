// RegionAPI: API layer
// File: og\og_prefixes_company\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../shared';
import type { OgPrefixesCompanyRecord, OgPrefixesCompanyUpsertUpsertPayload } from './types';

interface BackendOgPrefixesCompany {
  id?: number;
  code_prefix?: string;
  prefix_name?: string;
  is_active?: boolean;
}

const toOgPrefixesCompanyRecord = (item: BackendOgPrefixesCompany): OgPrefixesCompanyRecord => ({
  og_prefixes_company_id: item.og_prefixes_company_id,
  code_prefix: item.code_prefix ?? '',
  prefix_name: item.prefix_name ?? '',
  is_active: item.is_active ?? true,
});

export const ogPrefixesCompanyAPI = {
  listPrefixesCompany: async (): Promise<OgPrefixesCompanyRecord[]> => {
    const res = await requestJson<ApiResponse<BackendOgPrefixesCompany[]> | BackendOgPrefixesCompany[]>(
      '/api/og-prefixes-company',
      { method: 'GET' },
      'Failed to fetch og prefixes company list'
    );
    return unwrapRows(res).map(toOgPrefixesCompanyRecord);
  },

  createPrefixesCompany: async (payload: OgPrefixesCompanyUpsertUpsertPayload): Promise<OgPrefixesCompanyRecord> => {
    const res = await requestJson<ApiResponse<BackendOgPrefixesCompany> | BackendOgPrefixesCompany>(
      '/api/og-prefixes-company',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create og prefixes company'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create prefixes company');
    return toOgPrefixesCompanyRecord(row);
  },

  updatePrefixesCompany: async (id: number, payload: OgPrefixesCompanyUpsertUpsertPayload): Promise<OgPrefixesCompanyRecord> => {
    const res = await requestJson<ApiResponse<BackendOgPrefixesCompany> | BackendOgPrefixesCompany>(
      `/api/og-prefixes-company/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update og prefixes company'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update prefixes company');
    return toOgPrefixesCompanyRecord(row);
  },

  deletePrefixesCompany: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/og-prefixes-company/${id}`,
      { method: 'DELETE' },
      'Failed to delete og prefixes company'
    );
  },
};
