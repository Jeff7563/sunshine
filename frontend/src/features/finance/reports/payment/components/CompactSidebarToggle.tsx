import type { ElementType } from 'react';

type CompactSidebarToggleProps<T extends string> = {
  value: T;
  options: { val: T; label: string; icon?: ElementType }[];
  onChange: (v: T) => void;
};

export const CompactSidebarToggle = <T extends string>({
  value,
  options,
  onChange,
}: CompactSidebarToggleProps<T>) => (
  <div className="grid grid-cols-1 gap-1">
    {options.map(({ val, label, icon: Icon }) => (
      <button
        key={val}
        type="button"
        onClick={() => onChange(val)}
        className={`w-full text-left px-3 py-1.5 rounded-md text-[12px] font-semibold transition-all border flex items-center gap-2 ${
          value === val
            ? 'bg-gray-950 text-white border-gray-800'
            : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200 hover:text-primary-600'
        }`}
      >
        {value === val && <div className="w-0.5 h-3.5 bg-primary-500 rounded-full" />}
        {Icon && <Icon size={13} />}
        {label}
      </button>
    ))}
  </div>
);
