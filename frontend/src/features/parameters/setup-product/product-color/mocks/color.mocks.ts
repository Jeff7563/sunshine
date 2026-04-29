import type { ColorItem, ColorFormData } from '../types';

export const COLOR_MOCK_DATA: ColorItem[] = [
  { id: 1, color_id: 1, color_name: 'สีแดง',   remark: 'สีแดงเข้มดูโดดเด่น', isActive: true,  is_active: true  },
  { id: 2, color_id: 2, color_name: 'สีดำ',    remark: 'สีดำคลาสสิก',        isActive: true,  is_active: true  },
  { id: 3, color_id: 3, color_name: 'สีขาว',   remark: 'สีขาวสะอาดตา',       isActive: true,  is_active: true  },
  { id: 4, color_id: 4, color_name: 'สีฟ้า',   remark: 'สีฟ้าสดใส',          isActive: false, is_active: false },
  { id: 5, color_id: 5, color_name: 'สีเขียว', remark: 'สีเขียวสบายตา',      isActive: true,  is_active: true  },
];

export const COLOR_INITIAL_FORM: ColorFormData = {
  color_name: '',
  remark: '',
  is_active: true,
};
