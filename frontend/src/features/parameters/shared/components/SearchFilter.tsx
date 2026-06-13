import { TbSearch } from "react-icons/tb";
import { FaXmark } from 'react-icons/fa6';

interface SearchFilterProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SearchFilter = ({
  value,
  onChange,
  placeholder = 'ค้นหาข้อมูล...',
}: SearchFilterProps) => {
  return (
    <div className="relative">
      <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-9 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
          title="ล้างค้นหา"
        >
          <FaXmark className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export default SearchFilter;
