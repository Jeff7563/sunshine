import type { VendorCompany, VendorCompanyFormData } from '../types';

let mockVendorCompanies: VendorCompany[] = [
  {
    id: 1,
    vendorId: 'VND001',
    vendorName: 'บริษัท ตัวอย่าง ซัพพลาย จำกัด',
    address: '123 ถนนสุขุมวิท กรุงเทพมหานคร 10110',
    phoneNo: '02-111-2222',
    email: 'info@example-supply.co.th',
    creditTermDays: 30,
    vendorType: 'goods',
    accountCode: 'AP-001',
    customerRefId: 'CUST-REF-001',
    taxId: '1234567890123',
    orgType: 'head-office',
    branchNo: '',
    defaultPaymentMethod: 'transfer',
    remark: '',
    isActive: true,
  },
];

const getNextId = () => mockVendorCompanies.reduce((max, item) => Math.max(max, item.id), 0) + 1;

export const vendorCompanyApi = {
  getAll: async (): Promise<VendorCompany[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...mockVendorCompanies]), 300));
  },

  create: async (payload: VendorCompanyFormData): Promise<VendorCompany> => {
    const created: VendorCompany = { id: getNextId(), ...payload };
    mockVendorCompanies = [...mockVendorCompanies, created];
    return new Promise((resolve) => setTimeout(() => resolve(created), 300));
  },

  update: async (id: number, payload: VendorCompanyFormData): Promise<VendorCompany> => {
    mockVendorCompanies = mockVendorCompanies.map((item) => (item.id === id ? { id, ...payload } : item));

    const updated = mockVendorCompanies.find((item) => item.id === id)!;
    return new Promise((resolve) => setTimeout(() => resolve(updated), 300));
  },

  delete: async (id: number): Promise<void> => {
    mockVendorCompanies = mockVendorCompanies.filter((item) => item.id !== id);
    return new Promise((resolve) => setTimeout(() => resolve(), 250));
  },
};