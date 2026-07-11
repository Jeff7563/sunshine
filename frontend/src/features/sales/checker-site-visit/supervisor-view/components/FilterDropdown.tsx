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
      <div
        className={`inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white py-2 pr-8 transition-all
                    hover:border-gray-300 focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-500/10
                    ${icon ? 'pl-2.5' : 'pl-3'}`}
      >
        {icon ? <span className="shrink-0 text-gray-400">{icon}</span> : null}
        <select
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          className="appearance-none cursor-pointer border-0 bg-transparent p-0 text-xs font-normal text-gray-700 outline-none focus:ring-0"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
      <TbChevronDown
        size={12}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
      />
    </div>
  );
}
