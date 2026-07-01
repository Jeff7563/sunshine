import api from '@/middleware/http';

export interface BkReturnedCheckReason {
  returned_check_reason_id: number;
  id: number;
  returned_check_code: string;
  description: string;
  remarks?: string;
  is_active: boolean;
}

export interface BkReturnedCheckReasonFormData {
  returned_check_code: string;
  description: string;
  remarks?: string;
  is_active: boolean;
}

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface BackendReturnedCheckReason {
  ReturnedCheckReasonId?: number;
  Id?: number;
  ReturnedCheckCode?: string;
  Description?: string;
  Remarks?: string;
  IsActive?: boolean;
}

const mapToReturnedCheckReason = (item: BackendReturnedCheckReason): BkReturnedCheckReason => ({
  returned_check_reason_id: item.ReturnedCheckReasonId ?? item.Id ?? 0,
  id: item.Id ?? 0,
  returned_check_code: item.ReturnedCheckCode ?? '',
  description: item.Description ?? '',
  remarks: item.Remarks,
  is_active: item.IsActive ?? false,
});

const mapToBackendPayload = (data: BkReturnedCheckReasonFormData) => ({
  returned_check_code: data.returned_check_code,
  description: data.description,
  remarks: data.remarks || null,
  is_active: data.is_active,
});

export const bkReturnedCheckReasonAPI = {
  getAll: async (): Promise<BkReturnedCheckReason[]> => {
    const res = await api.get<ApiResponse<BackendReturnedCheckReason[]>>('/parameters/returned-check-reasons');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToReturnedCheckReason);
  },

  create: async (data: BkReturnedCheckReasonFormData): Promise<BkReturnedCheckReason> => {
    const res = await api.post<ApiResponse<BackendReturnedCheckReason>>(
      '/parameters/returned-check-reasons',
      mapToBackendPayload(data),
    );
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create returned check reason');
    return mapToReturnedCheckReason(row);
  },

  update: async (id: number, data: BkReturnedCheckReasonFormData): Promise<BkReturnedCheckReason> => {
    const res = await api.put<ApiResponse<BackendReturnedCheckReason>>(
      `/parameters/returned-check-reasons/${id}`,
      mapToBackendPayload(data),
    );
    const row = res.data?.data;
    if (!row) throw new Error('Failed to update returned check reason');
    return mapToReturnedCheckReason(row);
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/parameters/returned-check-reasons/${id}`);
  },
};

export { bkReturnedCheckReasonAPI as returnedCheckReasonApi };
