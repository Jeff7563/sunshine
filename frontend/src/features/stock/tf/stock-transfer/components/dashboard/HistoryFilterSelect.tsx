interface FilterOption {
  value: string;
  label: string;
}

interface HistoryFilterSelectProps {
  label: string;
  value: string;
  options: FilterOption[];
  allLabel: string;
  onChange: (value: string) => void;
}

/** select filter แบบ dropdown ธรรมดา ใช้ในแผงตัวกรองของ TransferHistoryView */
export default function HistoryFilterSelect({ label, value, options, allLabel, onChange }: HistoryFilterSelectProps) {
  return (
    <label className="flex w-full flex-col gap-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-400">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10"
      >
        <option value="all">{allLabel}</option>
        {options.map((option) => (
          <option key={`${label}-${option.value}`} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
