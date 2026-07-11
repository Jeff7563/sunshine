// RegionAPI: API layer
// File: ctm\ctm_occupation_group\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse, pickId } from '../../og/shared';
import type {
  CtmOccupationGroupRecord,
  CtmOccupationGroupUpsertPayload,
} from './types';

interface CtmOccupationGroupResponse {
  id: number;
  code: string;
  name: string;
  is_active?: boolean;
  company_os_id?: number | null;
}

const toCtmOccupationGroupRecord = (
  item: CtmOccupationGroupResponse,
): CtmOccupationGroupRecord => ({
  id: pickId(item as unknown as Record<string, unknown>),
  code: item.code,
  name: item.name,
  is_active: item.is_active,
  company_os_id: item.company_os_id,
});

export const ctmOccupationGroupAPI = {
  listOccupationGroups: async (): Promise<CtmOccupationGroupRecord[]> => {
    const res = await requestJson<
      ApiResponse<CtmOccupationGroupResponse[]> | CtmOccupationGroupResponse[]
    >(
      '/api/ctm/customer-occupation-groups',
      { method: 'GET' },
      'Failed to fetch customer occupation groups',
    );
    return unwrapRows(res).map(toCtmOccupationGroupRecord);
  },

  createOccupationGroup: async (
    payload: CtmOccupationGroupUpsertPayload,
  ): Promise<CtmOccupationGroupRecord> => {
    const res = await requestJson<
      ApiResponse<CtmOccupationGroupResponse> | CtmOccupationGroupResponse
    >(
      '/api/ctm/customer-occupation-groups',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer occupation group',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create item');
    return toCtmOccupationGroupRecord(row);
  },

  updateOccupationGroup: async (
    id: number,
    payload: CtmOccupationGroupUpsertPayload,
  ): Promise<CtmOccupationGroupRecord> => {
    const res = await requestJson<
      ApiResponse<CtmOccupationGroupResponse> | CtmOccupationGroupResponse
    >(
      `/api/ctm/customer-occupation-groups/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer occupation group',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update item');
    return toCtmOccupationGroupRecord(row);
  },

  deleteOccupationGroup: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/ctm/customer-occupation-groups/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer occupation group',
    );
  },
};
