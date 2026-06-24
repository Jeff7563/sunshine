import { TbFolder } from 'react-icons/tb';

export const LookupInput = ({
  label, value, onClick,
}: { label: string; value: string; onClick: () => void }) => (
  <div className="flex flex-col group/field">
    <label className="text-base font-medium text-gray-700 ml-1 mb-1">{label}</label>
    <div className="relative flex overflow-hidden rounded-xl border border-gray-200 bg-white transition-all group-hover/field:border-primary-300 focus-within:ring-4 focus-within:ring-primary-500/10 focus-within:border-primary-500">
      <input
        readOnly
        value={value}
        placeholder="-- ทั้งหมด --"
        onClick={onClick}
        className="w-full px-4 py-3 text-[14px] font-normal text-gray-950 outline-none cursor-pointer bg-transparent"
      />
      <button
        onClick={onClick}
        className="px-4 bg-primary-500 text-primary-text flex items-center justify-center hover:bg-primary-600 transition-colors"
      >
        <TbFolder size={20} />
      </button>
    </div>
  </div>
);

export const SidebarToggle = <T extends string>({
  value, options, onChange,
}: {
  value: T;
  options: { val: T; label: string; icon?: any }[];
  onChange: (v: T) => void;
}) => (
  <div className="grid grid-cols-1 gap-2">
    {options.map(({ val, label, icon: Icon }) => (
      <button
        key={val}
        onClick={() => onChange(val)}
        className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${
          value === val
            ? 'bg-gray-950 text-white border-gray-800 shadow-xl'
            : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200 hover:text-primary-600'
        }`}
      >
        {value === val && <div className="w-1 h-5 bg-primary-500 rounded-full" />}
        {Icon && <Icon size={16} />}
        {label}
      </button>
    ))}
  </div>
);
