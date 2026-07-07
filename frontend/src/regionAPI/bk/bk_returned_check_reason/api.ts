import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { BkReturnedCheckReason, BkReturnedCheckReasonFormData } from './types';

interface BackendReturnedCheckReason {
  ReturnedCheckReasonId?: number;
  Id?: number;
  ReturnedCheckCode?: string;
  Description?: string;
  Remarks?: string;
  IsActive?: boolean;
  returned_check_reason_id?: number;
  id?: number;
  returned_check_code?: string;
  description?: string;
  remarks?: string | null;
  is_active?: boolean;
}

const noRedirect = { redirectOnError: false as const };

const ENDPOINT = '/api/bk-returned-check-reason';

const mapToReturnedCheckReason = (item: BackendReturnedCheckReason): BkReturnedCheckReason => ({
  returned_check_reason_id: item.returned_check_reason_id ?? item.ReturnedCheckReasonId ?? item.id ?? item.Id ?? 0,
  id: item.id ?? item.Id ?? item.returned_check_reason_id ?? item.ReturnedCheckReasonId ?? 0,
  returned_check_code: item.returned_check_code ?? item.ReturnedCheckCode ?? '',
  description: item.description ?? item.Description ?? '',
  remarks: item.remarks ?? item.Remarks,
  is_active: item.is_active ?? item.IsActive ?? false,
});

const mapToBackendPayload = (data: BkReturnedCheckReasonFormData) => ({
  returned_check_code: data.returned_check_code,
  description: data.description,
  remarks: data.remarks || null,
  is_active: data.is_active,
});

export const bkReturnedCheckReasonAPI = {
  getAll: async (): Promise<BkReturnedCheckReason[]> => {
    const res = await requestJson<ApiResponse<BackendReturnedCheckReason[]> | BackendReturnedCheckReason[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch returned check reasons',
      noRedirect,
    );
    return unwrapRows(res).map(mapToReturnedCheckReason);
  },

  create: async (data: BkReturnedCheckReasonFormData): Promise<BkReturnedCheckReason> => {
    const res = await requestJson<ApiResponse<BackendReturnedCheckReason> | BackendReturnedCheckReason>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(mapToBackendPayload(data)) },
      'Failed to create returned check reason',
      noRedirect,
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create returned check reason');
    return mapToReturnedCheckReason(row);
  },

  update: async (id: number, data: BkReturnedCheckReasonFormData): Promise<BkReturnedCheckReason> => {
    const res = await requestJson<ApiResponse<BackendReturnedCheckReason> | BackendReturnedCheckReason>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(mapToBackendPayload(data)) },
      'Failed to update returned check reason',
      noRedirect,
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update returned check reason');
    return mapToReturnedCheckReason(row);
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete returned check reason',
      noRedirect,
    );
  },
};

export { bkReturnedCheckReasonAPI as returnedCheckReasonApi };
