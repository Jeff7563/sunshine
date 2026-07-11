import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows, mapPdDbRow } from '../pd_shared';
import type { PdProductGradeRecord, PdProductGradeUpsertPayload } from './types';

const ENDPOINT = '/api/pd/pd_product_setup_grade/grades';

export const pdProductGradeAPI = {
  listGrades: async (): Promise<PdProductGradeRecord[]> => {
    const res = await requestJson<PdApiResponse<PdProductGradeRecord[]> | PdProductGradeRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch grade',
    );
    return unwrapPdRows(res).map((r) => mapPdDbRow(r, 'pd_product_grades'));
  },

  createGrade: async (payload: PdProductGradeUpsertPayload): Promise<PdProductGradeRecord> => {
    const res = await requestJson<PdApiResponse<PdProductGradeRecord> | PdProductGradeRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create grade',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to create grade');
    return mapPdDbRow(row, 'pd_product_grades');
  },

  updateGrade: async (id: number, payload: PdProductGradeUpsertPayload): Promise<PdProductGradeRecord> => {
    const res = await requestJson<PdApiResponse<PdProductGradeRecord> | PdProductGradeRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update grade',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('Failed to update grade');
    return mapPdDbRow(row, 'pd_product_grades');
  },

  deleteGrade: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete grade',
    );
  },
};
