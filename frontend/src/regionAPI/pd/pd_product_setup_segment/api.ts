// RegionAPI: API layer
// File: pd\pd_product_setup_segment\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data (เกียร์รถ).

import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type {
  PdProductsegmentRecord,
  PdProductSegmentUpsertPayload,
} from './types';

interface PdProductSegmentResponse {
  id?: number;
  Segment_id?: number;
  pd_product_segment_id?: number;
  code?: string;
  Segment_code?: string;
  pd_product_segment_code?: string;
  name?: string;
  Segment_name?: string;
  pd_product_segment_name?: string;
  is_active?: boolean;
}

const toPdProductSegmentRecord = (
  item: PdProductSegmentResponse,
): PdProductsegmentRecord => ({
  id: (item as any).pd_product_segment_id ?? item.id ?? item.Segment_id ?? 0,
  code: (item as any).pd_product_segment_code ?? item.code ?? item.Segment_code ?? "",
  name: (item as any).pd_product_segment_name ?? item.name ?? item.Segment_name ?? "",
  is_active: item.is_active,
});

export const pdProductSegmentAPI = {
  listSegments: async (): Promise<PdProductsegmentRecord[]> => {
    const res = await requestJson<
      PdApiResponse<PdProductSegmentResponse[]> | PdProductSegmentResponse[]
    >(
      '/api/pd/pd_product_setup_segment/segments',
      { method: 'GET' },
      'Failed to fetch Segments'
    );
    return unwrapPdRows(res).map(toPdProductSegmentRecord);
  },

  createSegment: async (
    payload: PdProductSegmentUpsertPayload,
  ): Promise<PdProductsegmentRecord> => {
    const res = await requestJson<
      PdApiResponse<PdProductSegmentResponse> | PdProductSegmentResponse
    >(
      '/api/pd/pd_product_setup_segment/segments',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create Segment'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create Segment');
    return toPdProductSegmentRecord(row);
  },

  updateSegment: async (
    id: number,
    payload: PdProductSegmentUpsertPayload,
  ): Promise<PdProductsegmentRecord> => {
    const res = await requestJson<
      PdApiResponse<PdProductSegmentResponse> | PdProductSegmentResponse
    >(
      `/api/pd/pd_product_setup_segment/segments/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update Segment'
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update Segment');
    return toPdProductSegmentRecord(row);
  },

  deleteSegment: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `/api/pd/pd_product_setup_segment/segments/${id}`,
      { method: 'DELETE' },
      'Failed to delete Segment'
    );
  },
};
