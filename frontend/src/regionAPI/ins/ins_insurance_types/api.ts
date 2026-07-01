import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { InsInsuranceTypeRecord, InsInsuranceTypeUpsertPayload } from './types';

export const getInsInsuranceTypes = async (): Promise<InsInsuranceTypeRecord[]> => {
  const response = await requestJson<ApiResponse<InsInsuranceTypeRecord[]>>('/api/v1/ins-insurance-types');
  return unwrapRows(response);
};

export const createInsInsuranceType = async (
  payload: InsInsuranceTypeUpsertPayload,
): Promise<InsInsuranceTypeRecord> => {
  const response = await requestJson<ApiResponse<InsInsuranceTypeRecord>>('/api/v1/ins-insurance-types', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return unwrapRow(response);
};

export const updateInsInsuranceType = async (
  id: number,
  payload: InsInsuranceTypeUpsertPayload,
): Promise<InsInsuranceTypeRecord> => {
  const response = await requestJson<ApiResponse<InsInsuranceTypeRecord>>(
    `/api/v1/ins-insurance-types/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
  );
  return unwrapRow(response);
};

export const deleteInsInsuranceType = async (id: number): Promise<void> => {
  await requestJson<ApiResponse<void>>(`/api/v1/ins-insurance-types/${id}`, {
    method: 'DELETE',
  });
};
