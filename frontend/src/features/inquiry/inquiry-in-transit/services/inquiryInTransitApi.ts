import type { InquiryInTransitFilters, InquiryInTransitResult } from '../hooks/useInquiryInTransit';

const mockBranches = [
  { id: 1, branch_code: 'B001', branch_name: 'สาขา กทม. หลักสี่' },
  { id: 2, branch_code: 'B002', branch_name: 'สาขา นนทบุรี' },
  { id: 3, branch_code: 'B003', branch_name: 'สาขา ปทุมธานี' },
  { id: 4, branch_code: 'B004', branch_name: 'สาขา สมุทรปราการ' },
  { id: 5, branch_code: 'B005', branch_name: 'สาขา ชลบุรี' },
];

const mockInTransitData: InquiryInTransitResult[] = [
  {
    fromBranchId: 1,
    fromBranchCode: 'B001',
    fromBranchName: 'สาขา กทม. หลักสี่',
    toBranchId: 2,
    toBranchCode: 'B002',
    toBranchName: 'สาขา นนทบุรี',
    documentNo: 'TR-2024-001',
    transferDate: '2024-04-15',
    brand: 'Honda',
    model: 'Click',
    style: '125i',
    color: 'แดง',
    size: '125',
    chassisNo: 'MH1JF2114XK123456',
    engineNo: 'JF12E345678',
  },
  {
    fromBranchId: 3,
    fromBranchCode: 'B003',
    fromBranchName: 'สาขา ปทุมธานี',
    toBranchId: 4,
    toBranchCode: 'B004',
    toBranchName: 'สาขา สมุทรปราการ',
    documentNo: 'TR-2024-002',
    transferDate: '2024-04-16',
    brand: 'Yamaha',
    model: 'Mio',
    style: '125',
    color: 'ดำ',
    size: '125',
    chassisNo: 'PW1JK5678XL123456',
    engineNo: 'JK45E678901',
    note: 'อะไหล่เสริม ชุดครอบแฟริง',
  },
  {
    fromBranchId: 1,
    fromBranchCode: 'B001',
    fromBranchName: 'สาขา กทม. หลักสี่',
    toBranchId: 5,
    toBranchCode: 'B005',
    toBranchName: 'สาขา ชลบุรี',
    documentNo: 'TR-2024-003',
    transferDate: '2024-04-17',
    brand: 'Honda',
    model: 'PCX',
    style: '160',
    color: 'ขาว',
    size: '160',
    chassisNo: 'MH1JM9101XK654321',
    engineNo: 'JM91E123456',
  },
  // {
  //   fromBranchId: 2,
  //   fromBranchCode: 'B002',
  //   fromBranchName: 'สาขา นนทบุรี',
  //   toBranchId: 3,
  //   toBranchCode: 'B003',
  //   fromBranchName: 'สาขา ปทุมธานี',
  //   toBranchName: 'สาขา นนทบุรี',
  //   documentNo: 'TR-2024-004',
  //   transferDate: '2024-04-18',
  //   brand: 'Suzuki',
  //   model: 'Address',
  //   style: '110',
  //   color: 'น้ำเงิน',
  //   size: '110',
  //   chassisNo: 'JS1AA7890XL456789',
  //   engineNo: 'AA11E345678',
  // },
  {
    fromBranchId: 4,
    fromBranchCode: 'B004',
    fromBranchName: 'สาขา สมุทรปราการ',
    toBranchId: 1,
    toBranchCode: 'B001',
    toBranchName: 'สาขา กทม. หลักสี่',
    documentNo: 'TR-2024-005',
    transferDate: '2024-04-19',
    brand: 'Honda',
    model: 'Wave',
    style: '125',
    color: 'เขียว',
    size: '125',
    chassisNo: 'MH1KL2345XK987654',
    engineNo: 'KL12E789012',
  },
];

export const inquiryInTransitApi = {
  getBranches: async (): Promise<unknown> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockBranches);
      }, 300);
    });
  },

  searchInTransit: async (filters: InquiryInTransitFilters): Promise<InquiryInTransitResult[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let filtered = [...mockInTransitData];

        if (filters.fromBranchId) {
          filtered = filtered.filter((item) => item.fromBranchId === filters.fromBranchId);
        }

        if (filters.toBranchId) {
          filtered = filtered.filter((item) => item.toBranchId === filters.toBranchId);
        }

        if (filters.startDate) {
          filtered = filtered.filter((item) => item.transferDate >= filters.startDate!);
        }

        if (filters.endDate) {
          filtered = filtered.filter((item) => item.transferDate <= filters.endDate!);
        }

        resolve(filtered);
      }, 500);
    });
  },
};