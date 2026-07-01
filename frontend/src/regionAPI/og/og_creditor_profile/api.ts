import http from '@/middleware/http';

export interface CreditorProfile {
  id: number;
  creditorType: 'individual' | 'legal-entity';
  creditorName: string;
  address: string;
  phone: string;
  email: string;
  creditDays: number;
  discount: number;
  accountCode: string;
  debtorAccountCode: string;
  taxId: string;
  organizationType: 'head-office' | 'branch';
  branch?: string;
  defaultPaymentMethod: 'cash' | 'credit' | 'advance';
}

export interface CreditorProfileFormData {
  creditorType: 'individual' | 'legal-entity';
  creditorName: string;
  address?: string;
  phone: string;
  email: string;
  creditDays: number;
  discount: number;
  accountCode: string;
  debtorAccountCode: string;
  taxId?: string;
  organizationType: 'head-office' | 'branch';
  branch?: string;
  defaultPaymentMethod: 'cash' | 'credit' | 'advance';
}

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

const mapToCreditorProfile = (item: BackendCreditorProfile): CreditorProfile => ({
  id: item.OgCreditorProfileId ?? 0,
  creditorType: (item.OgCreditorType ?? 'individual') as CreditorProfile['creditorType'],
  creditorName: item.OgCreditorName ?? '',
  address: item.OgAddress ?? '',
  phone: item.OgPhone ?? '',
  email: item.OgEmail ?? '',
  creditDays: item.OgCreditDays ?? 0,
  discount: item.OgDiscount ?? 0,
  accountCode: item.OgAccountCode ?? '',
  debtorAccountCode: item.OgDebtorAccountCode ?? '',
  taxId: item.OgTaxId ?? '',
  organizationType: (item.OgOrganizationType ?? 'head-office') as CreditorProfile['organizationType'],
  branch: item.OgBranch,
  defaultPaymentMethod: (item.OgDefaultPaymentMethod ?? 'cash') as CreditorProfile['defaultPaymentMethod'],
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

export const ogCreditorProfileAPI = {
  getAll: async (): Promise<CreditorProfile[]> => {
    const res = await http.get<ApiResponse<BackendCreditorProfile[]>>('/og-creditor-profile');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToCreditorProfile);
  },

  create: async (payload: CreditorProfileFormData): Promise<CreditorProfile> => {
    const res = await http.post<ApiResponse<BackendCreditorProfile>>('/og-creditor-profile', mapToBackendPayload(payload));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create creditor profile');
    return mapToCreditorProfile(row);
  },

  update: async (id: number, payload: CreditorProfileFormData): Promise<CreditorProfile> => {
    const res = await http.put<ApiResponse<BackendCreditorProfile>>(`/og-creditor-profile/${id}`, mapToBackendPayload(payload));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to update creditor profile');
    return mapToCreditorProfile(row);
  },

  delete: async (id: number): Promise<void> => {
    await http.delete(`/og-creditor-profile/${id}`);
  },
};

export default ogCreditorProfileAPI;
