import type { BrandItem, BrandFormData } from '../types';

export const BRAND_MOCK_DATA: BrandItem[] = [
  { id: 1, brandCode: 'BRD-001', brandName: 'Honda',    note: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น', isActive: true  },
  { id: 2, brandCode: 'BRD-002', brandName: 'Yamaha',   note: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น', isActive: true  },
  { id: 3, brandCode: 'BRD-003', brandName: 'Kawasaki', note: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น', isActive: true  },
  { id: 4, brandCode: 'BRD-004', brandName: 'Suzuki',   note: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น', isActive: false },
  { id: 5, brandCode: 'BRD-005', brandName: 'Ducati',   note: 'ยี่ห้อรถจักรยานยนต์จากอิตาลี',  isActive: true  },
];

export const BRAND_INITIAL_FORM: BrandFormData = {
  brandCode: '',
  brandName: '',
  note: '',
  isActive: true,
};
