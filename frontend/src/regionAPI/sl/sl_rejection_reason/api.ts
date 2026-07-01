import api from '@/middleware/http';

export interface SlRejectionReasonFormData {
  reason_code: string;
  name: string;
  description: string;
  is_active?: boolean;
}

export interface SlRejectionReasonRecord extends SlRejectionReasonFormData {
  id: number;
}

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface BackendRejectionReason {
  id?: number;
  reason_code?: string;
  name?: string;
  description?: string;
  is_active?: boolean;
}

const mapRecord = (item: BackendRejectionReason): SlRejectionReasonRecord => ({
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

export const slRejectionReasonAPI = {
  getAll: async (): Promise<SlRejectionReasonRecord[]> => {
    const res = await api.get<ApiResponse<BackendRejectionReason[]>>('/parameters/rejection-reasons');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapRecord);
  },

  create: async (data: SlRejectionReasonFormData): Promise<SlRejectionReasonRecord> => {
    const res = await api.post<ApiResponse<BackendRejectionReason>>(
      '/parameters/rejection-reasons',
      mapPayload(data),
    );
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create rejection reason');
    return mapRecord(row);
  },

  update: async (id: number, data: SlRejectionReasonFormData): Promise<SlRejectionReasonRecord> => {
    const res = await api.put<ApiResponse<BackendRejectionReason>>(
      `/parameters/rejection-reasons/${id}`,
      mapPayload(data),
    );
    const row = res.data?.data;
    if (!row) throw new Error('Failed to update rejection reason');
    return mapRecord(row);
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/parameters/rejection-reasons/${id}`);
  },
};

export { slRejectionReasonAPI as rejectionReasonApi };

export type RejectionReasonFormData = SlRejectionReasonFormData;
export type RejectionReasonItem = SlRejectionReasonRecord;
export type RejectionReasonResult = SlRejectionReasonRecord;
