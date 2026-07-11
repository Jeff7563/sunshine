// RegionAPI: API layer
// File: bk\bk_bank_payment_types\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRows, type ApiResponse } from '../../og/shared';
import type { BkBankPaymentTypeRecord } from './types';

interface BkBankPaymentTypeResponse {
  id: number;
  code: string;
  name: string;
}

const toBkBankPaymentTypeRecord = (item: BkBankPaymentTypeResponse): BkBankPaymentTypeRecord => ({
  payment_type_id: item.id,
  payment_type_code: item.code,
  payment_type_name: item.name,
});

export const bkBankPaymentTypeAPI = {
  listBkBankPaymentType: async (): Promise<BkBankPaymentTypeRecord[]> => {
    const res = await requestJson<ApiResponse<BkBankPaymentTypeResponse[]> | BkBankPaymentTypeResponse[]>(
      '/api/payment_types',
      { method: 'GET' },
      'Failed to fetch bk bank payment type list'
    );

    return unwrapRows(res).map(toBkBankPaymentTypeRecord);
  },
};
