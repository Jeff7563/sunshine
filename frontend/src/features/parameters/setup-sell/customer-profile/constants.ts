import type { CompanyType } from './types';

export const INPUT_CLS =
  'w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all duration-200';

export const COMPANY_TYPE_OPTIONS: Array<{ value: CompanyType | ''; label: string }> = [
  { value: 'บริษัทจำกัด', label: 'บริษัทจำกัด' },
  { value: 'ห้างหุ้นส่วน', label: 'ห้างหุ้นส่วน' },
  { value: 'บริษัทมหาชนจำกัด', label: 'บริษัทมหาชนจำกัด' },
  { value: 'หน่วยงานราชการ', label: 'หน่วยงานราชการ' },
];