import api from '../../../../../services/api';
import type { CreditorProfile, CreditorProfileFormData } from '../types';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface BackendCreditorProfile {
  OgCreditorProfileId?: number;
  OgCreditorType?: string;
  OgCreditorName?: string;
  OgAddress?: string;
  OgPhone?: string;
  OgEmail?: string;
  OgCreditDays?: number;
  OgDiscount?: number;
  OgAccountCode?: string;
  OgDebtorAccountCode?: string;
  OgTaxId?: string;
  OgOrganizationType?: string;
  OgBranch?: string;
  OgDefaultPaymentMethod?: string;
}

const mapToCreditorProfileResult = (item: BackendCreditorProfile): CreditorProfile => ({
  id: item.OgCreditorProfileId ?? 0,
  creditorType: (item.OgCreditorType ?? 'individual') as 'individual' | 'legal-entity',
  creditorName: item.OgCreditorName ?? '',
  address: item.OgAddress ?? '',
  phone: item.OgPhone ?? '',
  email: item.OgEmail ?? '',
  creditDays: item.OgCreditDays ?? 0,
  discount: item.OgDiscount ?? 0,
  accountCode: item.OgAccountCode ?? '',
  debtorAccountCode: item.OgDebtorAccountCode ?? '',
  taxId: item.OgTaxId ?? '',
  organizationType: (item.OgOrganizationType ?? 'head-office') as 'head-office' | 'branch',
  branch: item.OgBranch,
  defaultPaymentMethod: (item.OgDefaultPaymentMethod ?? 'cash') as 'cash' | 'credit' | 'advance',
});

const mapToBackendPayload = (data: CreditorProfileFormData) => ({
  og_creditor_type: data.creditorType,
  og_creditor_name: data.creditorName,
  og_address: data.address || '',
  og_phone: data.phone,
  og_email: data.email,
  og_credit_days: data.creditDays,
  og_discount: data.discount,
  og_account_code: data.accountCode,
  og_debtor_account_code: data.debtorAccountCode,
  og_tax_id: data.taxId || '',
  og_organization_type: data.organizationType,
  og_branch: data.branch || null,
  og_default_payment_method: data.defaultPaymentMethod,
});

export const creditorProfileApi = {
  getAll: async (): Promise<CreditorProfile[]> => {
    const res = await api.get<ApiResponse<BackendCreditorProfile[]>>('/og-creditor-profile');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToCreditorProfileResult);
  },

  create: async (payload: CreditorProfileFormData): Promise<CreditorProfile> => {
    const res = await api.post<ApiResponse<BackendCreditorProfile>>('/og-creditor-profile', mapToBackendPayload(payload));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create creditor profile');
    return mapToCreditorProfileResult(row);
  },

  update: async (id: number, payload: CreditorProfileFormData): Promise<CreditorProfile> => {
    const res = await api.put<ApiResponse<BackendCreditorProfile>>(`/og-creditor-profile/${id}`, mapToBackendPayload(payload));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to update creditor profile');
    return mapToCreditorProfileResult(row);
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/og-creditor-profile/${id}`);
  },
};
