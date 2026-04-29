import type { SizeItem, SizeFormData } from '../types';

export const SIZE_MOCK_DATA: SizeItem[] = [
  { id: 1, size: '110', note: 'รถจักรยานยนต์ขนาดเล็ก',     isActive: true  },
  { id: 2, size: '125', note: 'รถจักรยานยนต์ขนาดกลางเล็ก', isActive: true  },
  { id: 3, size: '150', note: 'รถจักรยานยนต์ขนาดกลาง',     isActive: true  },
  { id: 4, size: '250', note: 'รถจักรยานยนต์ขนาดกลางใหญ่', isActive: false },
  { id: 5, size: '500', note: 'รถจักรยานยนต์ขนาดใหญ่',     isActive: true  },
];

export const SIZE_INITIAL_FORM: SizeFormData = {
  size: '',
  note: '',
  isActive: true,
};
