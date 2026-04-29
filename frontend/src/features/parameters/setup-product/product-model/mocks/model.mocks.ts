import type { ModelItem, ModelFormData } from '../types';

export const MAIN_MODEL_MOCK_DATA: ModelItem[] = [
  { id: 1, modelCode: 'MDL-001', modelName: 'CB150R',    brand: 'Honda',    note: 'รถจักรยานยนต์แนวสปอร์ต',   isActive: true  },
  { id: 2, modelCode: 'MDL-002', modelName: 'NMAX',      brand: 'Yamaha',   note: 'รถจักรยานยนต์สกู๊ตเตอร์', isActive: true  },
  { id: 3, modelCode: 'MDL-003', modelName: 'Ninja 300', brand: 'Kawasaki', note: 'รถจักรยานยนต์แนวสปอร์ต',   isActive: true  },
  { id: 4, modelCode: 'MDL-004', modelName: 'GSX-R150',  brand: 'Suzuki',   note: 'รถจักรยานยนต์แนวสปอร์ต',   isActive: false },
  { id: 5, modelCode: 'MDL-005', modelName: 'Monster',   brand: 'Ducati',   note: 'รถจักรยานยนต์แนวเน็กเก็ด', isActive: true  },
];

export const SUB_MODEL_MOCK_DATA: ModelItem[] = [
  { id: 1, modelCode: 'SUB-001-1', modelName: 'CB150R Standard',      brand: 'Honda',    note: 'รุ่นมาตรฐาน',       isActive: true, parentModel: MAIN_MODEL_MOCK_DATA[0] },
  { id: 2, modelCode: 'SUB-001-2', modelName: 'CB150R Black Edition', brand: 'Honda',    note: 'รุ่น Black Edition', isActive: true, parentModel: MAIN_MODEL_MOCK_DATA[0] },
  { id: 3, modelCode: 'SUB-002-1', modelName: 'NMAX 155',             brand: 'Yamaha',   note: 'รุ่น 155cc',         isActive: true, parentModel: MAIN_MODEL_MOCK_DATA[1] },
  { id: 4, modelCode: 'SUB-003-1', modelName: 'Ninja 300 ABS',        brand: 'Kawasaki', note: 'รุ่น ABS',           isActive: true, parentModel: MAIN_MODEL_MOCK_DATA[2] },
];

export const MODEL_INITIAL_FORM: ModelFormData = {
  modelCode: '',
  modelName: '',
  brand: '',
  note: '',
  isActive: true,
  parentModel: null,
};
