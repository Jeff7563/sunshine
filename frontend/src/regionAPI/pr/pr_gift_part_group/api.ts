import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type {
  PartGroupApiPayload,
  PartGroupApiResponse,
  PartGroupFormData,
  PartGroupItem,
} from './types';

const toItem = (row: PartGroupApiResponse): PartGroupItem => ({
  id: row.group_id,
  group_id: row.group_id,
  group_code: row.group_code,
  group_name: row.group_name,
  group_remark: row.group_remark ?? '',
  is_active: row.is_active,
  isActive: row.is_active,
});

const toPayload = (form: PartGroupFormData): PartGroupApiPayload => ({
  group_code: form.group_code,
  group_name: form.group_name,
  group_remark: form.group_remark?.trim() ? form.group_remark : undefined,
  is_active: form.is_active,
});

const buildListEndpoint = (includeInactive = false): string =>
  includeInactive ? '/api/pr-part-group?include_inactive=true' : '/api/pr-part-group';

export const prGiftPartGroupAPI = {
  listPrGiftPartGroup: async (includeInactive = false): Promise<PartGroupItem[]> => {
    const res = await requestJson<ApiResponse<PartGroupApiResponse[]> | PartGroupApiResponse[]>(
      buildListEndpoint(includeInactive),
      { method: 'GET' },
      'Failed to fetch part group list',
    );

    return unwrapRows(res).map(toItem);
  },

  createPrGiftPartGroup: async (payload: PartGroupFormData): Promise<PartGroupItem> => {
    const res = await requestJson<ApiResponse<PartGroupApiResponse> | PartGroupApiResponse>(
      '/api/pr-part-group',
      {
        method: 'POST',
        body: JSON.stringify(toPayload(payload)),
      },
      'Failed to create part group',
    );

    const row = unwrapRow(res);
    if (!row) {
      throw new Error('Failed to create part group');
    }

    return toItem(row);
  },

  updatePrGiftPartGroup: async (id: number, payload: PartGroupFormData): Promise<PartGroupItem> => {
    const res = await requestJson<ApiResponse<PartGroupApiResponse> | PartGroupApiResponse>(
      `/api/pr-part-group/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(toPayload(payload)),
      },
      'Failed to update part group',
    );

    const row = unwrapRow(res);
    if (!row) {
      throw new Error('Failed to update part group');
    }

    return toItem(row);
  },

  deletePrGiftPartGroup: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pr-part-group/${id}`,
      { method: 'DELETE' },
      'Failed to delete part group',
    );
  },

  restorePrGiftPartGroup: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pr-part-group/${id}/restore`,
      { method: 'POST' },
      'Failed to restore part group',
    );
  },
};
