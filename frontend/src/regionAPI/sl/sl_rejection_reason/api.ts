import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { SlRejectionReasonFormData, SlRejectionReasonRecord } from './types';

interface RejectionReasonResponse {
  id?: number;
  reason_code?: string;
  name?: string;
  description?: string;
  is_active?: boolean;
}

const mapRecord = (item: RejectionReasonResponse): SlRejectionReasonRecord => ({
  id: item.id ?? 0,
  reason_code: item.reason_code ?? '',
  name: item.name ?? '',
  description: item.description ?? '',
  is_active: item.is_active ?? true,
});

const mapPayload = (data: SlRejectionReasonFormData) => ({
  reason_code: data.reason_code,
  name: data.name,
  description: data.description,
  is_active: data.is_active ?? true,
});

const ENDPOINT = '/parameters/rejection-reasons';

export const slRejectionReasonAPI = {
  getAll: async (): Promise<SlRejectionReasonRecord[]> => {
    const res = await requestJson<ApiResponse<RejectionReasonResponse[]> | RejectionReasonResponse[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch rejection reasons',
    );
    return unwrapRows(res).map(mapRecord);
  },

  create: async (data: SlRejectionReasonFormData): Promise<SlRejectionReasonRecord> => {
    const res = await requestJson<ApiResponse<RejectionReasonResponse> | RejectionReasonResponse>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(mapPayload(data)) },
      'Failed to create rejection reason',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create rejection reason');
    return mapRecord(row);
  },

  update: async (id: number, data: SlRejectionReasonFormData): Promise<SlRejectionReasonRecord> => {
    const res = await requestJson<ApiResponse<RejectionReasonResponse> | RejectionReasonResponse>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(mapPayload(data)) },
      'Failed to update rejection reason',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update rejection reason');
    return mapRecord(row);
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete rejection reason',
    );
  },
};

export { slRejectionReasonAPI as rejectionReasonApi };
