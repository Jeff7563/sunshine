import type { SizeItem, SizeFormData } from '../types';

export const SIZE_MOCK_DATA: SizeItem[] = [
  { size_id: 1, size_cc: '110', remark: 'รถจักรยานยนต์ขนาดเล็ก' },
  { size_id: 2, size_cc: '125', remark: 'รถจักรยานยนต์ขนาดกลางเล็ก' },
  { size_id: 3, size_cc: '150', remark: 'รถจักรยานยนต์ขนาดกลาง' },
  { size_id: 4, size_cc: '250', remark: 'รถจักรยานยนต์ขนาดกลางใหญ่' },
  { size_id: 5, size_cc: '500', remark: 'รถจักรยานยนต์ขนาดใหญ่' },
];

export const SIZE_INITIAL_FORM: SizeFormData = {
  size_cc: '',
  remark: '',
};
