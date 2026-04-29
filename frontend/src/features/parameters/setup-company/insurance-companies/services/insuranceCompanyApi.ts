import type { InsuranceCompany, InsuranceCompanyFormData } from '../types';

let mockInsuranceCompanies: InsuranceCompany[] = [
  {
    id: 1,
    companyCode: 'INS001',
    companyName: 'บริษัท ประกันภัย แห่งประเทศไทย จำกัด',
    address1: '123 ถนนสาทร แขวงสีลม เขตบางรัก',
    address2: 'กรุงเทพมหานคร 10500',
    phone: '02-123-4567',
    taxId: '1234567890123',
    organizationType: 'head-office',
    insuranceCommission: 5,
    compulsoryInsuranceCommission: 3,
    salesStaffCommission: 2,
    compulsoryInsuranceSalesStaffCommission: 1.5,
  },
  {
    id: 2,
    companyCode: 'INS002',
    companyName: 'บริษัท ประกันภัย เจนเนอรัล จำกัด',
    address1: '456 ถนนพระราม 4 แขวงคลองเตย',
    address2: 'กรุงเทพมหานคร 10110',
    phone: '02-987-6543',
    taxId: '9876543210987',
    organizationType: 'branch',
    branch: 'สาขาหลักสี่',
    insuranceCommission: 4.5,
    compulsoryInsuranceCommission: 2.5,
    salesStaffCommission: 1.8,
    compulsoryInsuranceSalesStaffCommission: 1.2,
  },
];

const getNextId = () =>
  mockInsuranceCompanies.reduce((max, item) => Math.max(max, item.id), 0) + 1;

export const insuranceCompanyApi = {
  getAll: async (): Promise<InsuranceCompany[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...mockInsuranceCompanies]), 300));
  },

  create: async (payload: InsuranceCompanyFormData): Promise<InsuranceCompany> => {
    const created: InsuranceCompany = { id: getNextId(), ...payload };
    mockInsuranceCompanies = [...mockInsuranceCompanies, created];
    return new Promise((resolve) => setTimeout(() => resolve(created), 300));
  },

  update: async (id: number, payload: InsuranceCompanyFormData): Promise<InsuranceCompany> => {
    mockInsuranceCompanies = mockInsuranceCompanies.map((item) =>
      item.id === id ? { id, ...payload } : item
    );

    const updated = mockInsuranceCompanies.find((item) => item.id === id)!;
    return new Promise((resolve) => setTimeout(() => resolve(updated), 300));
  },

  delete: async (id: number): Promise<void> => {
    mockInsuranceCompanies = mockInsuranceCompanies.filter((item) => item.id !== id);
    return new Promise((resolve) => setTimeout(() => resolve(), 250));
  },
};