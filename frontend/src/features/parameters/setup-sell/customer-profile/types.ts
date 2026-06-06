import type { CtmPartyTypeRecord } from '@/regionAPI/ctm';

export type CustomerType = 'person' | 'company';

// Customer entity tabs use dynamic codes from centralized ctm_party_type API
// Aligns with CtmPartyTypeRecord['code'] for full compatibility
export type CustomerEntityTab = CtmPartyTypeRecord['code'];

export interface ThaiTambon {
	[key: string]: string;
    tambonCode: string;
    tambonName: string;
    amphurCode: string;
    amphurName: string;
    provinceCode: string;
    provinceName: string;
    zipCode: string;
}

export interface CustomerAddress {
    id: number;
    houseNo: string;
    soi: string;
    road: string;
    village: string;
    tambonCode: string;
    tambonName: string;
    amphurCode: string;
    amphurName: string;
    provinceCode: string;
    provinceName: string;
    zipCode: string;
    phone: string;
	phone2: string;
    email: string;
    remarks: string;
    lat: number | null;
    lng: number | null;
}

// CustomerAddressOrderKey is now the code from CtmAddressTypeRecord API
export type CustomerAddressOrderKey = string;

export interface CustomerAddressOrderItem {
	key: CustomerAddressOrderKey;
	label: string;
	addressId: number | null;
}

export type OrganizationType = 'head-office' | 'branch';

export type CustomerProfileTab = 'history' | 'address' | 'crm';

export type CompanyType = 'บริษัทจำกัด' | 'ห้างหุ้นส่วน' | 'บริษัทมหาชนจำกัด' | 'หน่วยงานราชการ';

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
	taxId: number | null;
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
}

// CustomerProfileForm is the canonical form state — identical to fields.
export type CustomerProfileForm = CustomerProfileFormFields;

export interface CustomerProfileApiResponse extends CustomerProfileFormFields {
	id: number;
	createdAt: string;
	updatedAt: string;
}

export type CustomerProfile = CustomerProfileApiResponse;
export type CustomerProfileItem = CustomerProfileApiResponse;
