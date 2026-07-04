import http from "../../http";
import type { InsInsuranceTypeRecord, InsInsuranceTypeUpsertPayload } from "./types";

interface ApiResponse<T> {
  data: T;
  message?: string;
  success?: boolean;
}
export const getInsInsuranceTypes = async (): Promise<InsInsuranceTypeRecord[]> => {
  const response = await http.get<ApiResponse<InsInsuranceTypeRecord[]>>('/api/v1/ins-insurance-types');
  return response.data.data;
};

export const createInsInsuranceType = async (payload: InsInsuranceTypeUpsertPayload): Promise<InsInsuranceTypeRecord> => {
  const response = await http.post<ApiResponse<InsInsuranceTypeRecord>>('/api/v1/ins-insurance-types', payload);
  return response.data.data;
};

export const updateInsInsuranceType = async (id: number, payload: InsInsuranceTypeUpsertPayload): Promise<InsInsuranceTypeRecord> => {
  const response = await http.put<ApiResponse<InsInsuranceTypeRecord>>(`/api/v1/ins-insurance-types/${id}`, payload);
  return response.data.data;
};

export const deleteInsInsuranceType = async (id: number): Promise<void> => {
  await http.delete<ApiResponse<void>>(`/api/v1/ins-insurance-types/${id}`);
};
