import type { ProductTypeItem, ProductTypeFormData } from '../types';

export const PRODUCT_TYPE_MOCK_DATA: ProductTypeItem[] = [
  { id: 1, code: 'CAT-001', name: 'อุปกรณ์ไอที',     note: 'หมายเหตุสำหรับอุปกรณ์ไอที',      isActive: true  },
  { id: 2, code: 'CAT-002', name: 'เฟอร์นิเจอร์',    note: 'หมายเหตุสำหรับเฟอร์นิเจอร์',     isActive: true  },
  { id: 3, code: 'CAT-003', name: 'เครื่องแต่งกาย',  note: 'หมายเหตุสำหรับเครื่องแต่งกาย',  isActive: true  },
  { id: 4, code: 'CAT-004', name: 'อุปกรณ์กีฬา',     note: 'หมายเหตุสำหรับอุปกรณ์กีฬา',     isActive: false },
  { id: 5, code: 'CAT-005', name: 'เครื่องใช้ไฟฟ้า', note: 'หมายเหตุสำหรับเครื่องใช้ไฟฟ้า', isActive: true  },
];

export const PRODUCT_TYPE_INITIAL_FORM: ProductTypeFormData = {
  code: '',
  name: '',
  note: '',
  isActive: true,
};
