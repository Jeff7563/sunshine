import type { BrandItem, BrandFormData } from '../types';

export const BRAND_MOCK_DATA: BrandItem[] = [
  { id: 1, brand_id: 1, brand_name: 'Honda',    remark: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น', isActive: true,  is_active: true  },
  { id: 2, brand_id: 2, brand_name: 'Yamaha',   remark: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น', isActive: true,  is_active: true  },
  { id: 3, brand_id: 3, brand_name: 'Kawasaki', remark: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น', isActive: true,  is_active: true  },
  { id: 4, brand_id: 4, brand_name: 'Suzuki',   remark: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น', isActive: false, is_active: false },
  { id: 5, brand_id: 5, brand_name: 'Ducati',   remark: 'ยี่ห้อรถจักรยานยนต์จากอิตาลี',  isActive: true,  is_active: true  },
];

export const BRAND_INITIAL_FORM: BrandFormData = {
  brand_name: '',
  remark: '',
  is_active: true,
};
