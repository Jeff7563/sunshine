import api from '../../../../../services/api';
import type { VendorCompany, VendorCompanyFormData } from '../types';


interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface BackendVendorCompany {
  vendor_id?: number;
  vendor_name?: string;
  address?: string;
  phone_no?: string;
  email?: string;
  credit_term_days?: number;
  vendor_type?: string;
  account_code?: string;
  customer_ref_id?: string | null;
  vendor_ref_id?: string;
  tax_id?: string;
  org_type?: string;
  branch_no?: string;
  default_payment_method?: string;
  remark?: string;
  is_active?: boolean;
}

const mapToVendorCompany = (item: BackendVendorCompany): VendorCompany => ({
  id: item.vendor_id ?? 0,
  vendor_id: item.vendor_id ?? 0,
  vendor_name: item.vendor_name ?? '',
  address: item.address ?? '',
  phone_no: item.phone_no ?? '',
  email: item.email ?? '',
  credit_term_days: item.credit_term_days ?? 0,
  vendor_type: (item.vendor_type === 'COMPANY' || item.vendor_type === 'PERSON') ? item.vendor_type : 'COMPANY',
  account_code: item.account_code ?? '',
  customer_ref_id: item.customer_ref_id?.toString() ?? '',
  vendor_ref_id: item.vendor_ref_id ?? '',
  tax_id: item.tax_id ?? '',
  org_type: (item.org_type === 'HQ' || item.org_type === 'BRANCH') ? item.org_type : 'HQ',
  branch_no: item.branch_no ?? '',
  default_payment_method: (item.default_payment_method === 'CASH' || item.default_payment_method === 'TRANSFER' ||
    item.default_payment_method === 'CHEQUE' || item.default_payment_method === 'CREDIT')
    ? item.default_payment_method : 'CASH',
  remark: item.remark ?? '',
  is_active: item.is_active ?? true,
});

const mapToBackendPayload = (data: VendorCompanyFormData) => ({
  vendor_name: data.vendor_name,
  address: data.address,
  phone_no: data.phone_no,
  email: data.email,
  credit_term_days: typeof data.credit_term_days === 'string' && data.credit_term_days === '' ? 0 : data.credit_term_days,
  vendor_type: data.vendor_type,
  account_code: data.account_code,
  customer_ref_id: data.customer_ref_id || null,
  tax_id: data.tax_id,
  org_type: data.org_type,
  branch_no: data.org_type === 'HQ' ? '' : data.branch_no,
  default_payment_method: data.default_payment_method,
  remark: data.remark,
  is_active: data.is_active,
});

export const vendorCompanyApi = {
  getAll: async (): Promise<VendorCompany[]> => {
    const res = await api.get<ApiResponse<BackendVendorCompany[]>>('/company/vendors');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToVendorCompany);
  },

  create: async (payload: VendorCompanyFormData): Promise<VendorCompany> => {
    const res = await api.post<ApiResponse<BackendVendorCompany>>('/company/vendors', mapToBackendPayload(payload));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create vendor');
    return mapToVendorCompany(row);
  },

  update: async (id: number, payload: VendorCompanyFormData): Promise<VendorCompany> => {
    const res = await api.put<ApiResponse<BackendVendorCompany>>(`/company/vendors/${id}`, mapToBackendPayload(payload));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to update vendor');
    return mapToVendorCompany(row);
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/company/vendors/${id}`);
  },
};