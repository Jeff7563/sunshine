import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { FreebieTypeApiPayload, FreebieTypeApiResponse, FreebieTypeFormData, FreebieTypeItem } from './types';

const toItem = (row: FreebieTypeApiResponse): FreebieTypeItem => ({
  id: row.pr_freebie_type_id,
  type_id: row.pr_freebie_type_id,
  type_code: row.pr_freebie_type_code,
  type_name: row.pr_freebie_type_name,
  type_remark: row.remark ?? '',
  is_active: row.is_active,
  isActive: row.is_active,
});

const toPayload = (form: FreebieTypeFormData): FreebieTypeApiPayload => ({
  pr_freebie_type_code: form.type_code,
  pr_freebie_type_name: form.type_name,
  remark: form.type_remark?.trim() ? form.type_remark : undefined,
  is_active: form.is_active,
});

const buildListEndpoint = (includeInactive = false): string =>
  includeInactive ? '/api/pr-freebie-type?include_inactive=true' : '/api/pr-freebie-type';

export const prGiftFreebieTypeAPI = {
  listPrGiftFreebieType: async (includeInactive = false): Promise<FreebieTypeItem[]> => {
    const res = await requestJson<ApiResponse<FreebieTypeApiResponse[]> | FreebieTypeApiResponse[]>(
      buildListEndpoint(includeInactive),
      { method: 'GET' },
      'Failed to fetch freebie type list',
    );

    return unwrapRows(res).map(toItem);
  },

  createPrGiftFreebieType: async (payload: FreebieTypeFormData): Promise<FreebieTypeItem> => {
    const res = await requestJson<ApiResponse<FreebieTypeApiResponse> | FreebieTypeApiResponse>(
      '/api/pr-freebie-type',
      {
        method: 'POST',
        body: JSON.stringify(toPayload(payload)),
      },
      'Failed to create freebie type',
    );

    const row = unwrapRow(res);
    if (!row) {
      throw new Error('Failed to create freebie type');
    }

    return toItem(row);
  },

  updatePrGiftFreebieType: async (id: number, payload: FreebieTypeFormData): Promise<FreebieTypeItem> => {
    const res = await requestJson<ApiResponse<FreebieTypeApiResponse> | FreebieTypeApiResponse>(
      `/api/pr-freebie-type/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(toPayload(payload)),
      },
      'Failed to update freebie type',
    );

    const row = unwrapRow(res);
    if (!row) {
      throw new Error('Failed to update freebie type');
    }

    return toItem(row);
  },

  deletePrGiftFreebieType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pr-freebie-type/${id}`,
      { method: 'DELETE' },
      'Failed to delete freebie type',
    );
  },

  restorePrGiftFreebieType: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pr-freebie-type/${id}/restore`,
      { method: 'POST' },
      'Failed to restore freebie type',
    );
  },
};
