import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { PdProductConditionRecord, PdProductConditionUpsertPayload } from './types';

const ENDPOINT = '/api/pd/pd_product_setup_condition/conditions';

// backend ส่งชื่อ column จริงของ DB (pd_product_conditions_*) → map เป็น record ที่หน้าใช้ (id/name)
interface ConditionResponse {
  pd_product_conditions_id?: number;
  pd_product_conditions_name?: string;
  code?: string;
  is_active?: boolean;
}
const toRecord = (r: ConditionResponse): PdProductConditionRecord => ({
  id: r.pd_product_conditions_id ?? 0,
  name: r.pd_product_conditions_name ?? '',
  code: r.code,
  is_active: r.is_active ?? true,
});

export const pdProductConditionAPI = {
  listConditions: async (): Promise<PdProductConditionRecord[]> => {
    const res = await requestJson<PdApiResponse<ConditionResponse[]> | ConditionResponse[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch condition',
    );
    return unwrapPdRows(res).map(toRecord);
  },

  createCondition: async (payload: PdProductConditionUpsertPayload): Promise<PdProductConditionRecord> => {
    const res = await requestJson<PdApiResponse<ConditionResponse> | ConditionResponse>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create condition',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create condition');
    return toRecord(row);
  },

  updateCondition: async (id: number, payload: PdProductConditionUpsertPayload): Promise<PdProductConditionRecord> => {
    const res = await requestJson<PdApiResponse<ConditionResponse> | ConditionResponse>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update condition',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update condition');
    return toRecord(row);
  },

  deleteCondition: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete condition',
    );
  },
};
