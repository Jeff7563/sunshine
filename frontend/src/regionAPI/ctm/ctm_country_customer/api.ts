import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse, pickId } from '../../og/shared';
import type { CtmCountryRecord, CtmCountryUpsertPayload } from './types';

interface CtmCountryResponse {
  id: number;
  code: string;
  name: string;
}

const toRecord = (item: CtmCountryResponse): CtmCountryRecord => ({
  id: pickId(item as unknown as Record<string, unknown>),
  code: item.code,
  name: item.name,
});

export const ctmCountryAPI = {
  listCountries: async (): Promise<CtmCountryRecord[]> => {
    const res = await requestJson<ApiResponse<CtmCountryResponse[]> | CtmCountryResponse[]>(
      '/api/ctm/customer-countries',
      { method: 'GET' },
      'Failed to fetch countries'
    );
    return unwrapRows(res).map(toRecord);
  },

  createCountry: async (payload: CtmCountryUpsertPayload): Promise<CtmCountryRecord> => {
    const res = await requestJson<ApiResponse<CtmCountryResponse> | CtmCountryResponse>(
      '/api/ctm/customer-countries',
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create country'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create country');
    return toRecord(row);
  },

  updateCountry: async (id: number, payload: CtmCountryUpsertPayload): Promise<CtmCountryRecord> => {
    const res = await requestJson<ApiResponse<CtmCountryResponse> | CtmCountryResponse>(
      `/api/ctm/customer-countries/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update country'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update country');
    return toRecord(row);
  },

  deleteCountry: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-countries/${id}`,
      { method: 'DELETE' },
      'Failed to delete country'
    );
  },
};
