import type {
  ModelItem,
  ModelFormData,
  SubModelItem,
  SubModelFormData,
} from '../types';

export const MAIN_MODEL_MOCK_DATA: ModelItem[] = [
  { model_id: 1, model_name: 'CB150R', secondary_modal_name: 'CB150R Streetfire', brand_id: 1, brand_name: 'Honda', remark: 'รถจักรยานยนต์แนวสปอร์ต', modal_year: 2024, isActive: true, is_active: true },
  { model_id: 2, model_name: 'NMAX', secondary_modal_name: 'NMAX Connected', brand_id: 2, brand_name: 'Yamaha', remark: 'รถจักรยานยนต์สกู๊ตเตอร์', modal_year: 2023, isActive: true, is_active: true },
  { model_id: 3, model_name: 'Ninja 300', secondary_modal_name: 'Ninja 300 ABS', brand_id: 3, brand_name: 'Kawasaki', remark: 'รถจักรยานยนต์แนวสปอร์ต', modal_year: 2022, isActive: true, is_active: true },
  { model_id: 4, model_name: 'GSX-R150', secondary_modal_name: 'GSX-R150 MotoGP', brand_id: 4, brand_name: 'Suzuki', remark: 'รถจักรยานยนต์แนวสปอร์ต', modal_year: 2021, isActive: false, is_active: false },
  { model_id: 5, model_name: 'Monster', secondary_modal_name: 'Monster 937', brand_id: 5, brand_name: 'Ducati', remark: 'รถจักรยานยนต์แนวเน็กเก็ด', modal_year: 2024, isActive: true, is_active: true },
];

export const SUB_MODEL_MOCK_DATA: SubModelItem[] = [
  { sub_model_id: 1, sub_model_name: 'CB150R Standard', model_id: 1, model_name: 'CB150R', remark: 'รุ่นมาตรฐาน', isActive: true, is_active: true },
  { sub_model_id: 2, sub_model_name: 'CB150R Black Edition', model_id: 1, model_name: 'CB150R', remark: 'รุ่น Black Edition', isActive: true, is_active: true },
  { sub_model_id: 3, sub_model_name: 'NMAX 155', model_id: 2, model_name: 'NMAX', remark: 'รุ่น 155cc', isActive: true, is_active: true },
  { sub_model_id: 4, sub_model_name: 'Ninja 300 ABS', model_id: 3, model_name: 'Ninja 300', remark: 'รุ่น ABS', isActive: true, is_active: true },
];

export const MODEL_INITIAL_FORM: ModelFormData = {
  model_name: '',
  secondary_modal_name: '',
  brand_id: 0,
  remark: '',
  modal_year: new Date().getFullYear(),
  is_active: true,
};

export const SUB_MODEL_INITIAL_FORM: SubModelFormData = {
  sub_model_name: '',
  model_id: 0,
  remark: '',
  is_active: true,
};
