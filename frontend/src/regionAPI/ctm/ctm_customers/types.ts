// RegionAPI: Type definitions
// File: ctm\ctm_customers\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface CtmCustomerRecord {
  id: number;
  customerCode: string;
  idCardPicture?: string;
  createdAt: string;
  updatedAt: string;
  [key: string]: unknown;
}

export type CtmCustomerUpsertPayload = Record<string, unknown>;

export interface CtmCustomerPhotoUploadPayload {
  fileName: string;
  mimeType: string;
  imageBase64: string;
}

export interface CtmCustomerPhotoUploadResult {
  customerId: number;
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
}

export type CustomerType = 'person' | 'company';
export type OrganizationType = 'head-office' | 'branch';
export type CompanyType = 'บริษัทจำกัด' | 'ห้างหุ้นส่วน' | 'บริษัทมหาชนจำกัด' | 'หน่วยงานราชการ';

export interface CustomerProfileFormFields {
  customerCode: string;
  customerGroup: string;
  customerGrade: string;
  creditApprovalNo: string;
  fullName: string;
  firstName: string;
  lastName: string;
  customerType: CustomerType;
  isWholesale: boolean;
  taxId: string | null;
  receivableAccountCode: string;
  organizationType: OrganizationType;
  branchCode: string;
  nickname: string;
  birthday: string;
  age: string;
  cardType: string;
  cardNumber: string;
  issuedBy: string;
  cardIssuedDate: string;
  cardExpiryDate: string;
  country: string;
  nationality: string;
  occupationCode: string;
  workplace: string;
  creditLimit: string;
  memberNo: string;
  monthlyIncome: string;
  extraIncome: string;
  mobilePhone: string;
  fax: string;
  email: string;
  customerStatus: string;
  creditDays: string;
  creditBranch: string;
  contactPerson: string;
  maxScore: string;
  redeemableScore: string;
  earnedScore: string;
  remarks: string;
  educationLevel: string;
  email1: string;
  email2: string;
  residenceType: string;
  workplaceName: string;
  jobTitle: string;
  maritalStatus: string;
  childrenCount: string;
  driverLicenseNo: string;
  familyIncome: string;
  spouseBirthdate: string;
  child1Birthdate: string;
  child2Birthdate: string;
  child3Birthdate: string;
  child4Birthdate: string;
  spouseFirstName: string;
  spouseLastName: string;
  spouseIdCard: string;
  namePrefix: string;
  idCardAddress: string;
  updatedBy: string;
  directorName: string;
  companyType: CompanyType | '';
  intendedBrand: string;
  intendedModel: string;
  intendedVariant: string;
  intendedExteriorColor: string;
  intendedInteriorColor: string;
  intendedRoofColor: string;
  bookingDate: string;
  purchaseDate: string;
  accessories: string;
  crmRemark: string;
  id_card_picture: string;
}

export type CustomerProfileForm = CustomerProfileFormFields;

export interface CustomerProfileApiResponse extends CustomerProfileFormFields {
  id: number;
  createdAt: string;
  updatedAt: string;
}

export type CustomerProfile = CustomerProfileApiResponse;
export type CustomerProfileItem = CustomerProfileApiResponse;

export interface CreditHistoryRecord {
  requestNo: string;
  contractType: string;
  requestStatus: string;
  contractNo: string;
  saleDate: string;
  chassisNo: string;
  vehicleCondition: string;
  contractItemStatus: string;
  contractStatus: string;
}


export type CustomerProfileTab = 'history' | 'address' | 'salesInfo';

export interface PersonSearchFields {
  cardNumber: string;
  firstName: string;
  lastName: string;
  customerGroup: string;
  customerGrade: string;
}

export interface CompanySearchFields {
  taxId: string;
  companyName: string;
  directorName: string;
  customerGroup: string;
  customerGrade: string;
}

export type CustomerEntityTab = string;
