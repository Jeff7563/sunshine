// RegionAPI: API layer
// File: bk\bk_bank_payment_types\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRows, type ApiResponse } from '../../og/shared';
import type { BkBankPaymentTypeRecord } from './types';

interface BackendBkBankPaymentType {
  payment_type_id: number;
  payment_type_code: string;
  payment_type_name: string;
}

const toBkBankPaymentTypeRecord = (item: BackendBkBankPaymentType): BkBankPaymentTypeRecord => ({
  payment_type_id: item.payment_type_id,
  payment_type_code: item.payment_type_code,
  payment_type_name: item.payment_type_name,
});

export const bkBankPaymentTypeAPI = {
  listBkBankPaymentType: async (): Promise<BkBankPaymentTypeRecord[]> => {
    const res = await requestJson<ApiResponse<BackendBkBankPaymentType[]> | BackendBkBankPaymentType[]>(
      '/api/payment_types',
      { method: 'GET' },
      'Failed to fetch bk bank payment type list'
    );

    return unwrapRows(res).map(toBkBankPaymentTypeRecord);
  },
};
