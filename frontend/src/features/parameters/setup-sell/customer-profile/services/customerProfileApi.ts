import type { CustomerProfile, CustomerProfileForm } from '../types';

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

let mockCustomerProfiles: CustomerProfile[] = [];

const getNextId = () =>
  mockCustomerProfiles.reduce((max, item) => Math.max(max, item.id), 0) + 1;

const cloneInitialForm = (): CustomerProfileForm => ({
  ...INITIAL_FORM,
});

export const customerProfileApi = {
  getInitialForm: (): CustomerProfileForm => cloneInitialForm(),

  getAll: async (): Promise<CustomerProfile[]> => {
    return new Promise((resolve) =>
      setTimeout(() => resolve([...mockCustomerProfiles]), 300)
    );
  },

  getByCustomerCode: async (
    customerCode: string
  ): Promise<CustomerProfile | null> => {
    const profile =
      mockCustomerProfiles.find((item) => item.customerCode === customerCode) ?? null;
    return new Promise((resolve) => setTimeout(() => resolve(profile), 250));
  },

  create: async (payload: CustomerProfileForm): Promise<CustomerProfile> => {
    const now = new Date().toISOString();
    const created: CustomerProfile = {
      id: getNextId(),
      ...payload,
      createdAt: now,
      updatedAt: now,
    };

    mockCustomerProfiles = [...mockCustomerProfiles, created];
    return new Promise((resolve) => setTimeout(() => resolve(created), 300));
  },

  update: async (id: number, payload: CustomerProfileForm): Promise<CustomerProfile> => {
    const existing = mockCustomerProfiles.find((item) => item.id === id);
    if (!existing) {
      throw new Error('Customer profile not found');
    }

    const updated: CustomerProfile = {
      ...existing,
      id,
      ...payload,
      updatedAt: new Date().toISOString(),
    };

    mockCustomerProfiles = mockCustomerProfiles.map((item) =>
      item.id === id ? updated : item
    );

    return new Promise((resolve) => setTimeout(() => resolve(updated), 300));
  },

  delete: async (id: number): Promise<void> => {
    mockCustomerProfiles = mockCustomerProfiles.filter((item) => item.id !== id);
    return new Promise((resolve) => setTimeout(() => resolve(), 250));
  },
};
