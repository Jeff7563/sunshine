export interface SalesFinanceAccessoryItem {
	id: number;
	code: string;
	name: string;
	is_gift: 'Y' | 'N' | 'A';
	quantity: number;
	unit_price: number;
	discount: number;
	source: 'internal' | 'external';
}

export interface SalesFinancePaymentItem {
	id: number;
	paidBy: string;
	label: string;
	hasTax: boolean;
	amount: number;
	discount: number;
}

export interface SalesFinanceFormData {
	accessories: SalesFinanceAccessoryItem[];
	branch_id: number;
	contractDate: string;
	bookingNo: string;
	creditApprovalNo: string;
	quotationNo: string;
	saleDocumentNo: string;
	customerId: string;
	customerCode: string;
	prefix: string;
	firstName: string;
	lastName: string;
	customerName: string;
	chassisNo: string;
	licensePlate: string;
	productCode: string;
	vatRate: number;
	saleType: string;
	vatType: string;
	paymentMethod: string;
	printAddress: string;
	vehiclePrice: number;
	cashDiscount: number;
	invoiceNumber: string;
	invoiceDate: string;
	creditTerm: number;
	dueDate: string;
	salespersonId: string;
	salespersonCommission: number;
	releaseDocumentNo: string;
	releaseDate: string;
	externalCommission: number;
	giftValue: number;
	otherExpenses: number;
	debitNoteNo: string;
	debitNoteAmount: number;
	salesActivity: string;
	referrer: string;
	remark: string;
	prorateDocumentNo: string;
	insurancePolicyNo: string;
	prorateAmount: number;
	prorateCost: number;
	insuranceDocumentNo: string;
	insuranceAmount: number;
	insuranceCost: number;
	paymentItems: SalesFinancePaymentItem[];
    standardPrice: number;
    accessoryPrice: number;
    financeCommission: number;
    salesCommission: number;
    netVehiclePrice: number;
    downPayment: number;
    pratimaPolicyNo: string;
    pratimaAmount: number;
    pratimaCost: number;

}

export interface SalesFinanceItem extends SalesFinanceFormData {
	id: number;
	status: 'pending' | 'completed' | 'cancelled';
	netVehiclePrice: number;
	balance: number;
}
