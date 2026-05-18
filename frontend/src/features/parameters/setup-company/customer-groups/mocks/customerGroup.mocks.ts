import type { CustomerGroupResult, CustomerGroupFormData } from '../types';

export const CUSTOMER_GROUP_MOCK_DATA: CustomerGroupResult[] = [
  { id: 1, group_code: 'G001', group_name: 'ลูกค้ารายย่อย',    discount: 0,    is_active: true },
  { id: 2, group_code: 'G002', group_name: 'ลูกค้ารายใหญ่',    discount: 5.0,  is_active: true },
  { id: 3, group_code: 'G003', group_name: 'ลูกค้าระดับ VIP',  discount: 10.0, is_active: true },
  { id: 4, group_code: 'G004', group_name: 'ลูกค้าโครงการ',    discount: 8.0,  is_active: true },
  { id: 5, group_code: 'G005', group_name: 'ลูกค้าราคาบริษัท', discount: 7.5,  is_active: true },
];

export const CUSTOMER_GROUP_INITIAL_FORM: CustomerGroupFormData = {
  group_code: '',
  group_name: '',
  discount: 0,
  is_active: true,
};
