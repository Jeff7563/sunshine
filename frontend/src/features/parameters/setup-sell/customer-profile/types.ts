export type CustomerType = 'person' | 'company';

export interface ThaiTambon extends Record<string, unknown> {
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
    fax: string;
    remarks: string;
    mapImageUrl: string;
}

export type CustomerAddressOrderKey = 'mailing' | 'registered' | 'current';

export interface CustomerAddressOrderItem {
	key: CustomerAddressOrderKey;
	label: string;
	addressId: number | null;
}

export type OrganizationType = 'head-office' | 'branch';

export type CustomerProfileTab = 'history' | 'address' | 'crm';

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
	taxId: string;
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
	nationality: string;
	occupationCode: string;
	workplace: string;
	creditLimit: string;
	memberNo: string;
	monthlyIncome: string;
	extraIncome: string;
	mobilePhone: string;
	fax: string;
	customerStatus: string;
	creditDays: string;
	creditBranch: string;
	contactPerson: string;
	maxScore: string;
	redeemableScore: string;
	earnedScore: string;
	remarks: string;
	gender: string;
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

export interface CustomerProfileForm extends CustomerProfileFormFields {}

export interface CustomerProfileApiPayload extends CustomerProfileForm {}

export interface CustomerProfileApiResponse extends CustomerProfileForm {
	id: number;
	createdAt: string;
	updatedAt: string;
}

export type CustomerProfile = CustomerProfileApiResponse;

export type CustomerProfileItem = CustomerProfileApiResponse;

export type CustomerProfileFormData = CustomerProfileForm;
