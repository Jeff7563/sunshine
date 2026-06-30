export type ApprovalItemStatus = 'pending' | 'approved' | 'rejected';

export interface MockCashRequestApproval {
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

export const MOCK_CASH_REQUEST_APPROVALS: MockCashRequestApproval[] = [
  {
    id: '1',
    requestNo: 'CR-2026-00142',
    requestDate: '2026-06-28',
    branchName: 'สาขาลาดพร้าว',
    customerCode: 'C240001',
    customerName: 'นายสมชาย ใจดี',
    prefix: 'นาย',
    firstName: 'สมชาย',
    lastName: 'ใจดี',
    phone: '081-234-5678',
    idCard: '1-2345-67890-12-3',
    contactAddress: '123/4 หมู่ 5 ถ.พหลโยธิน แขวงจอมพล เขตจตุจักร กรุงเทพฯ',
    address: '123/4 หมู่ 5 ถ.พหลโยธิน แขวงจอมพล เขตจตุจักร กรุงเทพฯ 10900',
    referencePerson: 'คุณสมหญิง (ภรรยา)',
    vehicle: {
      brand: 'Honda',
      model: 'Wave 125i',
      variant: 'STD',
      color: 'แดง',
      chassisNo: 'MH1JF5130LK123456',
      engineNo: 'JF51E-1234567',
      licensePlate: '-',
      condition: 'ใหม่',
    },
    pricing: {
      storeCashPrice: 65000,
      cashPriceBeforeTax: 60747.66,
      cashPriceTax: 4252.34,
      cashPriceTotal: 65000,
      bookingNo: 'BK-2026-00891',
      bookingAmount: 5000,
    },
    discount: {
      amount: 3000,
      reason: 'ส่วนลดเปิดโปรเดือนมิถุนายน',
      status: 'pending',
    },
    insurance: {
      paymentType: 'self',
      years: 1,
      fee: 4500,
      status: 'pending',
    },
    act: {
      paymentType: 'free',
      fee: 0,
      status: 'approved',
    },
  },
  {
    id: '2',
    requestNo: 'CR-2026-00158',
    requestDate: '2026-06-29',
    branchName: 'สาขารามอินทรา',
    customerCode: 'C240088',
    customerName: 'นางสาววิไล รักเรียน',
    prefix: 'นางสาว',
    firstName: 'วิไล',
    lastName: 'รักเรียน',
    phone: '089-876-5432',
    idCard: '1-9876-54321-09-8',
    contactAddress: '88/2 ถ.รามอินทรา แขวงอนุสาวรีย์ เขตบางเขน กรุงเทพฯ',
    address: '88/2 ถ.รามอินทรา แขวงอนุสาวรีย์ เขตบางเขน กรุงเทพฯ 10220',
    referencePerson: 'คุณแม่ (ผู้แนะนำ)',
    vehicle: {
      brand: 'Yamaha',
      model: 'NMAX 155',
      variant: 'Connected',
      color: 'ดำ',
      chassisNo: 'MH3SG5620PK987654',
      engineNo: 'SG56E-9876543',
      licensePlate: '-',
      condition: 'ใหม่',
    },
    pricing: {
      storeCashPrice: 89900,
      cashPriceBeforeTax: 84018.69,
      cashPriceTax: 5881.31,
      cashPriceTotal: 89900,
      bookingNo: 'BK-2026-00905',
      bookingAmount: 10000,
    },
    discount: {
      amount: 5000,
      reason: 'ส่วนลดลูกค้าเก่า',
      status: 'pending',
    },
    insurance: {
      paymentType: 'free',
      years: 2,
      fee: 0,
      status: 'pending',
    },
    act: {
      paymentType: 'self',
      fee: 2500,
      status: 'pending',
    },
  },
  {
    id: '3',
    requestNo: 'CR-2026-00163',
    requestDate: '2026-06-30',
    branchName: 'สาขาลาดพร้าว',
    customerCode: 'C240102',
    customerName: 'บริษัท สยามมอเตอร์ จำกัด',
    prefix: '',
    firstName: 'บริษัท สยามมอเตอร์',
    lastName: 'จำกัด',
    phone: '02-123-4567',
    idCard: '0-1055-12345-67-8',
    contactAddress: '99 อาคารสยามทาวเวอร์ ชั้น 12 ถ.พหลโยธิน',
    address: '99 อาคารสยามทาวเวอร์ ชั้น 12 ถ.พหลโยธิน กรุงเทพฯ 10400',
    referencePerson: 'คุณประเสริฐ (ผู้จัดการจัดซื้อ)',
    vehicle: {
      brand: 'Honda',
      model: 'PCX 160',
      variant: 'ABS',
      color: 'ขาว',
      chassisNo: 'MH1KF4510NK456789',
      engineNo: 'KF45E-4567890',
      licensePlate: '-',
      condition: 'ใหม่',
    },
    pricing: {
      storeCashPrice: 112000,
      cashPriceBeforeTax: 104672.9,
      cashPriceTax: 7327.1,
      cashPriceTotal: 112000,
      bookingNo: '',
      bookingAmount: 0,
    },
    discount: {
      amount: 8000,
      reason: 'ส่วนลดขายส่ง 3 คัน',
      status: 'pending',
    },
    insurance: {
      paymentType: 'self',
      years: 3,
      fee: 12000,
      status: 'pending',
    },
    act: {
      paymentType: 'self',
      fee: 2500,
      status: 'pending',
    },
  },
];
