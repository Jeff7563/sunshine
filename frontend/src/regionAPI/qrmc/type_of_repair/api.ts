// RegionAPI: API layer
// File: qrmc/type_of_repair/api.ts

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { TypeOfRepair, CreateTypeOfRepair as TypeOfRepairInput } from './types';

export const typeOfRepairAPI = {
  listAll: async (): Promise<TypeOfRepair[]> => {
    const res = await requestJson<ApiResponse<TypeOfRepair[]> | TypeOfRepair[]>(
      '/api/qrmc/type-of-repairs',
      { method: 'GET' },
      'ไม่สามารถดึงข้อมูลประเภทการซ่อมได้'
    );
    return unwrapRows(res);
  },

  getById: async (id: number): Promise<TypeOfRepair | undefined> => {
    const res = await requestJson<ApiResponse<TypeOfRepair> | TypeOfRepair>(
      `/api/qrmc/type-of-repairs/${id}`,
      { method: 'GET' },
      'ไม่พบข้อมูลประเภทการซ่อม'
    );
    return unwrapRow(res);
  },

  create: async (input: TypeOfRepairInput): Promise<TypeOfRepair | undefined> => {
    const res = await requestJson<ApiResponse<TypeOfRepair> | TypeOfRepair>(
      '/api/qrmc/type-of-repairs',
      { method: 'POST', body: JSON.stringify(input) },
      'ไม่สามารถเพิ่มประเภทการซ่อมได้'
    );
    return unwrapRow(res);
  },

  update: async (id: number, input: Partial<TypeOfRepairInput>): Promise<TypeOfRepair | undefined> => {
    const res = await requestJson<ApiResponse<TypeOfRepair> | TypeOfRepair>(
      `/api/qrmc/type-of-repairs/${id}`,
      { method: 'PUT', body: JSON.stringify(input) },
      'ไม่สามารถแก้ไขประเภทการซ่อมได้'
    );
    return unwrapRow(res);
  },

  remove: async (id: number): Promise<void> => {
    await requestJson<void>(
      `/api/qrmc/type-of-repairs/${id}`,
      { method: 'DELETE' },
      'ไม่สามารถลบประเภทการซ่อมได้'
    );
  },
};
