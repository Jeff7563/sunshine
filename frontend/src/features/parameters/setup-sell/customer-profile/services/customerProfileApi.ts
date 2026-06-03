import { ctmCustomersAPI } from '@/regionAPI/ctm/ctm_customers';
import type {
  CustomerProfileApiResponse,
  CustomerProfileForm,
  CustomerProfileItem
} from '../types';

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
  taxId: null,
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
  country: 'Thailand',
  nationality: 'ไทย',
  occupationCode: '',
  workplace: '',
  creditLimit: '',
  memberNo: '',
  monthlyIncome: '',
  extraIncome: '',
  mobilePhone: '',
  fax: '',
  email: '',
  customerStatus: 'N',
  creditDays: '',
  creditBranch: '',
  contactPerson: '',
  maxScore: '',
  redeemableScore: '',
  earnedScore: '',
  remarks: '',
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
  namePrefix: '',
  idCardAddress: '',
  updatedBy: '',
  directorName: '',
  companyType: '',
};

const cloneInitialForm = (): CustomerProfileForm => ({
  ...INITIAL_FORM,
});

const mapFromApi = (item: CustomerProfileApiResponse): CustomerProfileItem => ({ ...item });

export const customerProfileApi = {
  getInitialForm: (): CustomerProfileForm => cloneInitialForm(),
  getAll: async (): Promise<CustomerProfileItem[]> => {
    const data = await ctmCustomersAPI.listCustomers();
    return data.map(mapFromApi);
  },
  getById: async (id: number): Promise<CustomerProfileItem> => {
    const data = await ctmCustomersAPI.getCustomerById(id);
    if (!data) {
      throw new Error('Failed to fetch customer profile');
    }
    return mapFromApi(data);
  },
  getByCustomerCode: async (customerCode: string): Promise<CustomerProfileItem | null> => {
    const data = await ctmCustomersAPI.listCustomers(customerCode);
    const firstItem = data[0];
    return firstItem ? mapFromApi(firstItem) : null;
  },
  create: async (form: CustomerProfileForm): Promise<CustomerProfileItem> => {
    const data = await ctmCustomersAPI.createCustomer(form as unknown as Record<string, unknown>);
    return mapFromApi(data);
  },
  update: async (id: number, form: CustomerProfileForm): Promise<CustomerProfileItem> => {
    const data = await ctmCustomersAPI.updateCustomer(id, form as unknown as Record<string, unknown>);
    return mapFromApi(data);
  },
  delete: async (id: number): Promise<void> => {
    await ctmCustomersAPI.deleteCustomer(id);
  },
};

export default customerProfileApi;
