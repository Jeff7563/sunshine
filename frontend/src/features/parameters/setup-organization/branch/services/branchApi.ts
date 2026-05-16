import api from '../../../../../services/api';
import type { BranchItem, BranchFormData } from '../types';
import { MOCK_BRANCHES } from '@/mocks';

const USE_MOCK_DATA = true; // Temporary hardcode for dev, or use env
const mockDelay = () => new Promise(resolve => setTimeout(resolve, 300));

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface BackendBranch {
  OgBranchId?: number;
  OgBranchCode?: string;
  OgBranchName?: string;
  OgAddress?: string;
  OgOrgType?: string;
  OgCompanyName?: string;
  OgBranchOrder?: number;
  OgBranchCodeShort?: string;
  OgProvince?: string;
  OgPhoneNumber?: string;
  OgEmail?: string;
  OgIsActive?: boolean;
}

const mapToBranchItem = (item: BackendBranch): BranchItem => ({
  id: item.OgBranchId ?? 0,
  branch_id: item.OgBranchId ?? 0,
  branch_code: item.OgBranchCode ?? '',
  branch_name: item.OgBranchName ?? '',
  address: item.OgAddress ?? '',
  org_type: item.OgOrgType,
  company_name: item.OgCompanyName,
  branch_order: item.OgBranchOrder,
  branch_code_short: item.OgBranchCodeShort,
  province: item.OgProvince,
  phone_number: item.OgPhoneNumber,
  email: item.OgEmail,
  is_active: item.OgIsActive ?? false,
});

const mapToBackendPayload = (data: BranchFormData) => ({
  og_branch_code: data.branch_code,
  og_branch_name: data.branch_name,
  og_address: data.address || '',
  og_org_type: data.org_type,
  og_company_name: data.company_name,
  og_branch_order: data.branch_order,
  og_branch_code_short: data.branch_code_short,
  og_province: data.province,
  og_phone_number: data.phone_number,
  og_email: data.email,
  og_is_active: data.is_active,
});

export const branchApi = {
  getAll: async (): Promise<BranchItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return MOCK_BRANCHES as any;
    }
    const res = await api.get<ApiResponse<BackendBranch[]>>('/parameters/branches');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToBranchItem);
  },

  create: async (data: BranchFormData): Promise<BranchItem> => {
    const res = await api.post<ApiResponse<BackendBranch>>('/parameters/branches', mapToBackendPayload(data));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create branch');
    return mapToBranchItem(row);
  },

  update: async (id: number, data: BranchFormData): Promise<BranchItem> => {
    const res = await api.put<ApiResponse<BackendBranch>>(`/parameters/branches/${id}`, mapToBackendPayload(data));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to update branch');
    return mapToBranchItem(row);
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/parameters/branches/${id}`);
  },
};
