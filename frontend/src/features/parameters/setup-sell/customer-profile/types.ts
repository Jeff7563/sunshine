export type CustomerType = 'person' | 'company';

export type OrganizationType = 'head-office' | 'branch';

export type CustomerProfileTab = 'history' | 'address' | 'crm';

export interface CustomerProfileForm {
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
}

export interface CustomerProfile extends CustomerProfileForm {
	id: number;
	createdAt: string;
	updatedAt: string;
}
