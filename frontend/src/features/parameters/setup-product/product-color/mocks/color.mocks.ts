import type { ColorItem, ColorFormData } from '../types';

export const COLOR_MOCK_DATA: ColorItem[] = [
  { id: 1, colorName: 'สีแดง',   note: 'สีแดงเข้มดูโดดเด่น', isActive: true  },
  { id: 2, colorName: 'สีดำ',    note: 'สีดำคลาสสิก',        isActive: true  },
  { id: 3, colorName: 'สีขาว',   note: 'สีขาวสะอาดตา',       isActive: true  },
  { id: 4, colorName: 'สีฟ้า',   note: 'สีฟ้าสดใส',          isActive: false },
  { id: 5, colorName: 'สีเขียว', note: 'สีเขียวสบายตา',      isActive: true  },
];

export const COLOR_INITIAL_FORM: ColorFormData = {
  colorName: '',
  note: '',
  isActive: true,
};
