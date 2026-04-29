import type { StyleItem, StyleFormData } from '../types';

export const STYLE_MOCK_DATA: StyleItem[] = [
  { id: 1, brand: 'Honda',  model: 'CB150R',   styleName: 'Sport Black',   details: 'สไตล์สปอร์ตสีดำ',        note: '', stylePreviewUrl: '', backgroundPreviewUrl: '', isActive: true  },
  { id: 2, brand: 'Honda',  model: 'PCX160',   styleName: 'City Silver',   details: 'สไตล์ซิตี้สีเงิน',       note: '', stylePreviewUrl: '', backgroundPreviewUrl: '', isActive: true  },
  { id: 3, brand: 'Yamaha', model: 'NMAX 155', styleName: 'Urban Blue',    details: 'สไตล์เออร์แบนสีน้ำเงิน', note: '', stylePreviewUrl: '', backgroundPreviewUrl: '', isActive: true  },
  { id: 4, brand: 'Yamaha', model: 'YZF-R3',   styleName: 'Racing Red',    details: 'สไตล์แข่งสีแดง',         note: '', stylePreviewUrl: '', backgroundPreviewUrl: '', isActive: true  },
  { id: 5, brand: 'Suzuki', model: 'GSX-R150', styleName: 'Classic White', details: 'สไตล์คลาสสิกสีขาว',     note: '', stylePreviewUrl: '', backgroundPreviewUrl: '', isActive: false },
];

export const STYLE_INITIAL_FORM: StyleFormData = {
  brand: '',
  model: '',
  styleName: '',
  details: '',
  note: '',
  stylePreviewUrl: '',
  backgroundPreviewUrl: '',
  isActive: true,
};
