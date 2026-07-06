<<<<<<< HEAD
import http from "../../http";
import type { InsInsuranceTypeRecord, InsInsuranceTypeUpsertPayload } from "./types";
=======
import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '@/regionAPI/shared/apiResponse';
import type { InsInsuranceTypeRecord, InsInsuranceTypeUpsertPayload } from './types';

const BASE = '/api/v1/ins-insurance-types';
>>>>>>> 325268542028388a45bd161dc6366ddb606880b2

interface ApiResponse<T> {
  data: T;
  message?: string;
  success?: boolean;
}
export const getInsInsuranceTypes = async (): Promise<InsInsuranceTypeRecord[]> => {
  const response = await requestJson<ApiResponse<InsInsuranceTypeRecord[]>>(
    BASE,
    { method: 'GET' },
    'Failed to fetch insurance types',
  );
  return unwrapRows(response);
};

export const createInsInsuranceType = async (
  payload: InsInsuranceTypeUpsertPayload,
): Promise<InsInsuranceTypeRecord> => {
  const response = await requestJson<ApiResponse<InsInsuranceTypeRecord>>(
    BASE,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    'Failed to create insurance type',
  );
  const row = unwrapRow(response);
  if (!row) throw new Error('Failed to create insurance type');
  return row;
};

export const updateInsInsuranceType = async (
  id: number,
  payload: InsInsuranceTypeUpsertPayload,
): Promise<InsInsuranceTypeRecord> => {
  const response = await requestJson<ApiResponse<InsInsuranceTypeRecord>>(
    `${BASE}/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    'Failed to update insurance type',
  );
  const row = unwrapRow(response);
  if (!row) throw new Error('Failed to update insurance type');
  return row;
};

export const deleteInsInsuranceType = async (id: number): Promise<void> => {
  await requestJson<ApiResponse<void>>(
    `${BASE}/${id}`,
    { method: 'DELETE' },
    'Failed to delete insurance type',
  );
};
