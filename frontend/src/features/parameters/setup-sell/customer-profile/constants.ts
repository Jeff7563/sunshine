export const INPUT_CLS =
  'w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-800 placeholder-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all text-sm';

export const COMPANY_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'co-ltd', label: 'บริษัทจำกัด' },
  { value: 'partnership', label: 'ห้างหุ้นส่วนจำกัด' },
  { value: 'public-co', label: 'บริษัทมหาชนจำกัด' },
  { value: 'store', label: 'ร้านค้า / ห้างร้าน' },
  { value: 'other', label: 'อื่นๆ' },
];
