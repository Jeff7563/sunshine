import { FaMagnifyingGlass } from 'react-icons/fa6';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  width?: string;
}

const SearchBar = ({ value, onChange, placeholder = 'ค้นหา...', width = 'w-80' }: SearchBarProps) => (
  <div className="relative">
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`pl-10 pr-4 py-2 bg-gray-100 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-400 rounded-full text-sm ${width} transition-all outline-none border`}
    />
    <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
  </div>
);

export default SearchBar;
