import type {
  CustomerProfileApiPayload,
  CustomerProfileApiResponse,
  CustomerProfileForm,
  CustomerProfileFormData,
  CustomerProfileItem,
} from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');

const CUSTOMER_PROFILE_ENDPOINT = `${API_URL}/sales/customers`;

const getHeaders = (): HeadersInit => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const INITIAL_FORM: CustomerProfileForm = {
  customerCode: '',
  customerGroup: '',
  customerGrade: '',
  creditApprovalNo: '',
  fullName: '',
  firstName: '',
  lastName: '',
  customerType: 'person',
  isWholesale: false,
  taxId: '',
  receivableAccountCode: '',
  organizationType: 'head-office',
  branchCode: '',
  nickname: '',
  birthday: '',
  age: '',
  cardType: 'บัตรประชาชน',
  cardNumber: '',
  issuedBy: '',
  cardIssuedDate: '',
  cardExpiryDate: '',
  nationality: 'ไทย',
  occupationCode: '',
  workplace: '',
  creditLimit: '',
  memberNo: '',
  monthlyIncome: '',
  extraIncome: '',
  mobilePhone: '',
  fax: '',
  customerStatus: 'N',
  creditDays: '',
  creditBranch: '',
  contactPerson: '',
  maxScore: '0',
  redeemableScore: '0',
  earnedScore: '0',
  remarks: '',
};

const cloneInitialForm = (): CustomerProfileForm => ({
  ...INITIAL_FORM,
});

const mapCustomerProfileFromApi = (item: CustomerProfileApiResponse): CustomerProfileItem => ({
  id: item.id,
  customerCode: item.customerCode,
  customerGroup: item.customerGroup,
  customerGrade: item.customerGrade,
  creditApprovalNo: item.creditApprovalNo,
  fullName: item.fullName,
  firstName: item.firstName,
  lastName: item.lastName,
  customerType: item.customerType,
  isWholesale: item.isWholesale,
  taxId: item.taxId,
  receivableAccountCode: item.receivableAccountCode,
  organizationType: item.organizationType,
  branchCode: item.branchCode,
  nickname: item.nickname,
  birthday: item.birthday,
  age: item.age,
  cardType: item.cardType,
  cardNumber: item.cardNumber,
  issuedBy: item.issuedBy,
  cardIssuedDate: item.cardIssuedDate,
  cardExpiryDate: item.cardExpiryDate,
  nationality: item.nationality,
  occupationCode: item.occupationCode,
  workplace: item.workplace,
  creditLimit: item.creditLimit,
  memberNo: item.memberNo,
  monthlyIncome: item.monthlyIncome,
  extraIncome: item.extraIncome,
  mobilePhone: item.mobilePhone,
  fax: item.fax,
  customerStatus: item.customerStatus,
  creditDays: item.creditDays,
  creditBranch: item.creditBranch,
  contactPerson: item.contactPerson,
  maxScore: item.maxScore,
  redeemableScore: item.redeemableScore,
  earnedScore: item.earnedScore,
  remarks: item.remarks,
  createdAt: item.createdAt,
  updatedAt: item.updatedAt,
});

const mapPayloadToApi = (form: CustomerProfileFormData): CustomerProfileApiPayload => ({
  customerCode: form.customerCode,
  customerGroup: form.customerGroup,
  customerGrade: form.customerGrade,
  creditApprovalNo: form.creditApprovalNo,
  fullName: form.fullName,
  firstName: form.firstName,
  lastName: form.lastName,
  customerType: form.customerType,
  isWholesale: form.isWholesale,
  taxId: form.taxId,
  receivableAccountCode: form.receivableAccountCode,
  organizationType: form.organizationType,
  branchCode: form.branchCode,
  nickname: form.nickname,
  birthday: form.birthday,
  age: form.age,
  cardType: form.cardType,
  cardNumber: form.cardNumber,
  issuedBy: form.issuedBy,
  cardIssuedDate: form.cardIssuedDate,
  cardExpiryDate: form.cardExpiryDate,
  nationality: form.nationality,
  occupationCode: form.occupationCode,
  workplace: form.workplace,
  creditLimit: form.creditLimit,
  memberNo: form.memberNo,
  monthlyIncome: form.monthlyIncome,
  extraIncome: form.extraIncome,
  mobilePhone: form.mobilePhone,
  fax: form.fax,
  customerStatus: form.customerStatus,
  creditDays: form.creditDays,
  creditBranch: form.creditBranch,
  contactPerson: form.contactPerson,
  maxScore: form.maxScore,
  redeemableScore: form.redeemableScore,
  earnedScore: form.earnedScore,
  remarks: form.remarks,
});

const parseError = async (res: Response, fallbackMessage: string) => {
  try {
    const body = await res.json();
    if (typeof body?.error === 'string' && body.error.trim()) {
      return body.error;
    }
  } catch {
    // Ignore JSON parse errors and use fallback message.
  }
  return fallbackMessage;
};

export const customerProfileApi = {
  getInitialForm: (): CustomerProfileForm => cloneInitialForm(),

  getAll: async (): Promise<CustomerProfileItem[]> => {
    const res = await fetch(CUSTOMER_PROFILE_ENDPOINT, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to fetch customer profiles'));
    }

    const data = (await res.json()) as CustomerProfileApiResponse[];
    return data.map(mapCustomerProfileFromApi);
  },

  getById: async (id: number): Promise<CustomerProfileItem> => {
    const res = await fetch(`${CUSTOMER_PROFILE_ENDPOINT}/${id}`, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to fetch customer profile'));
    }

    const data = (await res.json()) as CustomerProfileApiResponse;
    return mapCustomerProfileFromApi(data);
  },

  getByCustomerCode: async (customerCode: string): Promise<CustomerProfileItem | null> => {
    const res = await fetch(`${CUSTOMER_PROFILE_ENDPOINT}?customerCode=${encodeURIComponent(customerCode)}`, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to fetch customer profile by code'));
    }

    const data = (await res.json()) as CustomerProfileApiResponse[];
    const firstItem = data[0];
    return firstItem ? mapCustomerProfileFromApi(firstItem) : null;
  },

  create: async (form: CustomerProfileFormData): Promise<CustomerProfileItem> => {
    const payload = mapPayloadToApi(form);
    const res = await fetch(CUSTOMER_PROFILE_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to create customer profile'));
    }

    const data = (await res.json()) as CustomerProfileApiResponse;
    return mapCustomerProfileFromApi(data);
  },

  update: async (id: number, form: CustomerProfileFormData): Promise<CustomerProfileItem> => {
    const payload = mapPayloadToApi(form);
    const res = await fetch(`${CUSTOMER_PROFILE_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to update customer profile'));
    }

    const data = (await res.json()) as CustomerProfileApiResponse;
    return mapCustomerProfileFromApi(data);
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${CUSTOMER_PROFILE_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to delete customer profile'));
    }
  },
};

export default customerProfileApi;
