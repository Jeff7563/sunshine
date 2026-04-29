import type { FinanceCompany, FinanceCompanyFormData } from '../types';

let mockFinanceCompanies: FinanceCompany[] = [
  {
    id: 1,
    financeCode: 'FIN001',
    financeName: 'บริษัท ไฟแนนซ์ กรุงเทพ จำกัด',
    address1: '789 ถนนพหลโยธิน แขวงสามเสนใน',
    address2: 'กรุงเทพมหานคร 10400',
    phone: '02-555-1234',
    financeCommission: 3.5,
    debtorAccountCode: 'ACCT-FIN-001',
    taxId: '4567890123456',
    organizationType: 'head-office',
    commissionCalculationMethod: 'installment-years',
  },
  {
    id: 2,
    financeCode: 'FIN002',
    financeName: 'บริษัท ไฟแนนซ์ ชลบุรี จำกัด',
    address1: '321 ถนนเจ้าฟ้า ตำบลบางปลาสร้อย',
    address2: 'อำเภอเมือง จังหวัดชลบุรี 20000',
    phone: '038-123-456',
    financeCommission: 4,
    debtorAccountCode: 'ACCT-FIN-002',
    taxId: '6543210987654',
    organizationType: 'branch',
    branch: 'สาขาศรีราชา',
    commissionCalculationMethod: 'fix-years',
    fixYears: 3,
  },
];

const getNextId = () =>
  mockFinanceCompanies.reduce((max, item) => Math.max(max, item.id), 0) + 1;

export const financeCompanyApi = {
  getAll: async (): Promise<FinanceCompany[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...mockFinanceCompanies]), 300));
  },

  create: async (payload: FinanceCompanyFormData): Promise<FinanceCompany> => {
    const created: FinanceCompany = { id: getNextId(), ...payload };
    mockFinanceCompanies = [...mockFinanceCompanies, created];
    return new Promise((resolve) => setTimeout(() => resolve(created), 300));
  },

  update: async (id: number, payload: FinanceCompanyFormData): Promise<FinanceCompany> => {
    mockFinanceCompanies = mockFinanceCompanies.map((item) =>
      item.id === id ? { id, ...payload } : item
    );

    const updated = mockFinanceCompanies.find((item) => item.id === id)!;
    return new Promise((resolve) => setTimeout(() => resolve(updated), 300));
  },

  delete: async (id: number): Promise<void> => {
    mockFinanceCompanies = mockFinanceCompanies.filter((item) => item.id !== id);
    return new Promise((resolve) => setTimeout(() => resolve(), 250));
  },
};