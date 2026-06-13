export const CheckboxOptionGroup = <T extends string>({
    label,
    value,
    options,
    onChange,
}: {
    label: string;
    value: T;
    options: { value: T; label: string }[];
    onChange: (value: T) => void;
}) => (
    <div className="space-y-3">
        <div className="text-sm font-semibold text-slate-700">{label}</div>
        <div className="grid grid-cols-1 gap-2">
            {options.map((option) => {
                const selected = option.value === value;
                return (
                    <label
                        key={option.value}
                        className={`flex items-center gap-3 rounded-3xl border px-4 py-4 text-sm font-semibold transition ${selected ? 'border-primary-500 bg-primary-50 text-slate-900' : 'border-gray-200 bg-white text-slate-700 hover:border-primary-300'}`}
                    >
                        <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => onChange(option.value)}
                            className="h-5 w-5 accent-primary-500 rounded"
                        />
                        <span>{option.label}</span>
                    </label>
                );
            })}
        </div>
    </div>
);
