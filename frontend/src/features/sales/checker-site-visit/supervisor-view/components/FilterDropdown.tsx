import { TbChevronDown } from 'react-icons/tb';

interface FilterDropdownProps<T extends string> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  icon?: React.ReactNode;
}

export function FilterDropdown<T extends string>({
  value,
  options,
  onChange,
  icon,
}: FilterDropdownProps<T>) {
  return (
    <div className="relative inline-flex items-center">
      {icon && <span className="absolute left-2.5 text-gray-400 pointer-events-none">{icon}</span>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className={`appearance-none text-xs font-normal text-gray-700 bg-white border border-gray-200 rounded-xl
                    pr-7 py-2 outline-none hover:border-gray-300 focus:border-primary-400 focus:ring-2
                    focus:ring-primary-500/10 transition-all cursor-pointer ${icon ? 'pl-7' : 'pl-3'}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <TbChevronDown size={12} className="absolute right-2 text-gray-400 pointer-events-none" />
    </div>
  );
}
