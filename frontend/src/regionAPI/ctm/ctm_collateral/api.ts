// RegionAPI: API layer
// File: ctm\ctm_collateral\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { CtmCollateralRecord, CtmCollateralUpsertPayload } from './types';

interface BackendCtmCollateral {
  id: number;
  code: string;
  name: string;
  score?: number;
  remark?: string;
  is_active?: boolean;
  min_age?: number;
  max_age?: number;
  min_income?: number;
  max_income?: number;
  company_os_id?: number | null;
  created_at?: string | null;
  created_by?: string | null;
  updated_at?: string | null;
  updated_by?: string | null;
}

const toCtmCollateralRecord = (item: BackendCtmCollateral): CtmCollateralRecord => ({
  id: item.id,
  code: item.code,
  name: item.name,
  score: item.score,
  remark: item.remark || '',
  is_active: item.is_active,
  min_age: item.min_age,
  max_age: item.max_age,
  min_income: item.min_income,
  max_income: item.max_income,
  company_os_id: item.company_os_id,
  created_at: item.created_at,
  created_by: item.created_by,
  updated_at: item.updated_at,
  updated_by: item.updated_by,
});

export const ctmCollateralAPI = {
  listCollaterals: async (): Promise<CtmCollateralRecord[]> => {
    const res = await requestJson<ApiResponse<BackendCtmCollateral[]> | BackendCtmCollateral[]>(
      '/api/ctm/customer-collaterals',
      { method: 'GET' },
      'Failed to fetch customer collaterals'
    );
    return unwrapRows(res).map(toCtmCollateralRecord);
  },

  createCollateral: async (payload: CtmCollateralUpsertPayload): Promise<CtmCollateralRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmCollateral> | BackendCtmCollateral>(
      '/api/ctm/customer-collaterals',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer collaterals'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmCollateralRecord(row);
  },

  updateCollateral: async (id: number, payload: CtmCollateralUpsertPayload): Promise<CtmCollateralRecord> => {
    const res = await requestJson<ApiResponse<BackendCtmCollateral> | BackendCtmCollateral>(
      `/api/ctm/customer-collaterals/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer collaterals'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmCollateralRecord(row);
  },

  deleteCollateral: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-collaterals/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer collaterals'
    );
  },
};

