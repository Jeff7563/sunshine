// คีย์ตรงกับที่ backend ส่งจริง (customer_to_json) — เป็น camelCase ไม่ใช่ snake_case
export interface CtmCustomerRecord {
  id: number;
  customerCode: string;
  customerType: string;
  fullName: string;
  firstName: string;
  lastName: string;
  namePrefix: string;
  customerGroup: string;
  customerGrade: string;
  cardType: string;
  cardNumber?: string | null;
  taxId?: string | null;
  nationality: string;
  directorName: string;
  companyType: string;
  id_card_picture?: string | null;
  gps?: unknown;
  updatedBy?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type CtmCustomer = CtmCustomerRecord;

/** payload ที่ backend อ่านตอน create/update — คีย์เดียวกับ response */
export interface CtmCustomerMutationInputRecord {
  customerCode: string;
  customerType: string;
  fullName: string;
  firstName: string;
  lastName: string;
  namePrefix: string;
  customerGroup: string;
  customerGrade: string;
  cardType: string;
  cardNumber?: string | null;
  taxId?: string | null;
  nationality: string;
  directorName: string;
  companyType: string;
  id_card_picture?: string | null;
  gps?: unknown;
  updatedBy?: string | null;
}

export type CtmCustomerMutationInput = CtmCustomerMutationInputRecord;

export interface CustomerListQuery {
  customer_code?: string;
}

export interface UploadPhotoUpsertPayload {
  file_name: string;
  mime_type: string;
  image_base64: string;
}

export type UploadPhotoRequest = UploadPhotoUpsertPayload;

export type CtmCustomerUpsertPayload = CtmCustomerMutationInputRecord;
export type CtmCustomerPhotoUploadPayload = UploadPhotoUpsertPayload;

export interface CtmCustomerPhotoUploadResult {
  customer_id: number;
  photo_path: string;
  file_name?: string;
}


// ---- UI/profile types (recovered) ----
export type CustomerType = 'IND' | 'CORP';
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
  phone: string;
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
