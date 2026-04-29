import type { StyleItem, StyleFormData } from '../types';

export const STYLE_MOCK_DATA: StyleItem[] = [
  { design_id: 1, brand_name: 'Honda',  model_name: 'CB150R',   description: 'สไตล์สปอร์ตสีดำ',        is_active: true  },
  { design_id: 2, brand_name: 'Honda',  model_name: 'PCX160',   description: 'สไตล์ซิตี้สีเงิน',       is_active: true  },
  { design_id: 3, brand_name: 'Yamaha', model_name: 'NMAX 155', description: 'สไตล์เออร์แบนสีน้ำเงิน', is_active: true  },
  { design_id: 4, brand_name: 'Yamaha', model_name: 'YZF-R3',   description: 'สไตล์แข่งสีแดง',         is_active: true  },
  { design_id: 5, brand_name: 'Suzuki', model_name: 'GSX-R150', description: 'สไตล์คลาสสิกสีขาว',     is_active: false },
];

export const STYLE_INITIAL_FORM: StyleFormData = {
  brand_name: '',
  model_name: '',
  description: '',
  is_active: true,
};
