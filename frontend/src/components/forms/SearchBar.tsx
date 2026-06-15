//// Search Bar Component
//// ช่องค้นหาพร้อมไอคอนค้นหา สำหรับใช้กรองหรือค้นหาข้อมูลภายในหน้าเว็บ
//// เช่น ตารางข้อมูล รายการสินค้า หรือข้อมูลต่าง ๆ

import { FaMagnifyingGlass } from 'react-icons/fa6';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  width?: string;
  isTransparent?: boolean;
}

const SearchBar = ({
  value,
  onChange,
  placeholder = 'ค้นหา...',
  width = 'w-80',
  isTransparent = false,
}: SearchBarProps) => (
  <div className="relative">
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-10 pl-10 pr-4 ${isTransparent ? 'bg-transparent' : 'bg-gray-50'} border border-gray-200 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 rounded-xl text-sm ${width} transition-all outline-none shadow-sm`}
    />
    <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
  </div>
);

export default SearchBar;
