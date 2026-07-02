export type ApprovalItemStatus = 'pending' | 'approved' | 'rejected';

export interface CashRequestApproval {
  id: string;
  requestNo: string;
  requestDate: string;
  branchName: string;
  customerCode: string;
  customerName: string;
  prefix: string;
  firstName: string;
  lastName: string;
  phone: string;
  idCard: string;
  contactAddress: string;
  address: string;
  referencePerson: string;
  vehicle: {
    brand: string;
    model: string;
    variant: string;
    color: string;
    chassisNo: string;
    engineNo: string;
    licensePlate: string;
    condition: string;
  };
  pricing: {
    storeCashPrice: number;
    cashPriceBeforeTax: number;
    cashPriceTax: number;
    cashPriceTotal: number;
    bookingNo: string;
    bookingAmount: number;
  };
  discount: {
    amount: number;
    reason: string;
    status: ApprovalItemStatus;
  };
  insurance: {
    paymentType: 'free' | 'self';
    years: number;
    fee: number;
    status: ApprovalItemStatus;
  };
  act: {
    paymentType: 'free' | 'self';
    fee: number;
    status: ApprovalItemStatus;
  };
}
