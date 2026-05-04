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
  gender: '',
  educationLevel: '',
  email1: '',
  email2: '',
  residenceType: '',
  workplaceName: '',
  jobTitle: '',
  maritalStatus: '',
  childrenCount: '',
  driverLicenseNo: '',
  familyIncome: '',
  spouseBirthdate: '',
  child1Birthdate: '',
  child2Birthdate: '',
  child3Birthdate: '',
  child4Birthdate: '',
  spouseFirstName: '',
  spouseLastName: '',
  spouseIdCard: '',
  intendedBrand: '',
  intendedModel: '',
  intendedVariant: '',
  intendedExteriorColor: '',
  intendedInteriorColor: '',
  intendedRoofColor: '',
  bookingDate: '',
  purchaseDate: '',
  accessories: '',
  crmRemark: '',
};

const cloneInitialForm = (): CustomerProfileForm => ({
  ...INITIAL_FORM,
});

const mapCustomerProfileFromApi = (item: CustomerProfileApiResponse): CustomerProfileItem => ({ ...item });

const mapPayloadToApi = (form: CustomerProfileFormData): CustomerProfileApiPayload => ({ ...form });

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
