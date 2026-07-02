import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../shared';
import type { CreditorProfile, CreditorProfileFormData } from './types';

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

const ENDPOINT = '/og-creditor-profile';

export const ogCreditorProfileAPI = {
  getAll: async (): Promise<CreditorProfile[]> => {
    const res = await requestJson<ApiResponse<BackendCreditorProfile[]> | BackendCreditorProfile[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch creditor profiles',
    );
    return unwrapRows(res).map(mapToCreditorProfile);
  },

  create: async (payload: CreditorProfileFormData): Promise<CreditorProfile> => {
    const res = await requestJson<ApiResponse<BackendCreditorProfile> | BackendCreditorProfile>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(mapToBackendPayload(payload)) },
      'Failed to create creditor profile',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create creditor profile');
    return mapToCreditorProfile(row);
  },

  update: async (id: number, payload: CreditorProfileFormData): Promise<CreditorProfile> => {
    const res = await requestJson<ApiResponse<BackendCreditorProfile> | BackendCreditorProfile>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(mapToBackendPayload(payload)) },
      'Failed to update creditor profile',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update creditor profile');
    return mapToCreditorProfile(row);
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete creditor profile',
    );
  },
};

export default ogCreditorProfileAPI;
