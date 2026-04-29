import type { ProductTypeItem, ProductTypeFormData } from '../types';

export const PRODUCT_TYPE_MOCK_DATA: ProductTypeItem[] = [
  { category_id: 1, category_name: 'อุปกรณ์ไอที',     remark: 'หมายเหตุสำหรับอุปกรณ์ไอที',      is_active: true  },
  { category_id: 2, category_name: 'เฟอร์นิเจอร์',    remark: 'หมายเหตุสำหรับเฟอร์นิเจอร์',     is_active: true  },
  { category_id: 3, category_name: 'เครื่องแต่งกาย',  remark: 'หมายเหตุสำหรับเครื่องแต่งกาย',  is_active: true  },
  { category_id: 4, category_name: 'อุปกรณ์กีฬา',     remark: 'หมายเหตุสำหรับอุปกรณ์กีฬา',     is_active: false },
  { category_id: 5, category_name: 'เครื่องใช้ไฟฟ้า', remark: 'หมายเหตุสำหรับเครื่องใช้ไฟฟ้า', is_active: true  },
];

export const PRODUCT_TYPE_INITIAL_FORM: ProductTypeFormData = {
  category_name: '',
  remark: '',
  is_active: true,
};
