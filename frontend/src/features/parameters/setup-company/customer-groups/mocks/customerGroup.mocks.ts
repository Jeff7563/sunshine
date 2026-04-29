import type { CustomerGroup, CustomerGroupFormData } from '../types';

export const CUSTOMER_GROUP_MOCK_DATA: CustomerGroup[] = [
  { id: 1, groupCode: 'G001', groupName: 'ลูกค้ารายย่อย',    discount: 0    },
  { id: 2, groupCode: 'G002', groupName: 'ลูกค้ารายใหญ่',    discount: 5.0  },
  { id: 3, groupCode: 'G003', groupName: 'ลูกค้าระดับ VIP',  discount: 10.0 },
  { id: 4, groupCode: 'G004', groupName: 'ลูกค้าโครงการ',    discount: 8.0  },
  { id: 5, groupCode: 'G005', groupName: 'ลูกค้าราคาบริษัท', discount: 7.5  },
];

export const CUSTOMER_GROUP_INITIAL_FORM: CustomerGroupFormData = {
  groupCode: '',
  groupName: '',
  discount: 0,
};
