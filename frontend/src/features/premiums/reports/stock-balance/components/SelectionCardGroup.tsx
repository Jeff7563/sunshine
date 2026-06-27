type SelectionCardGroupProps<T extends string> = {
    label: string;
    name: string;
    value: T;
    options: Array<{ id: T; label: string }>;
    onChange: (value: T) => void;
    inline?: boolean;
};

export const SelectionCardGroup = <T extends string>({
    label,
    name,
    value,
    options,
    onChange,
    inline = false,
}: SelectionCardGroupProps<T>) => (
    <div className="space-y-2">
        <div className="ml-1 text-sm font-medium text-gray-700">{label}</div>
        <div className={inline ? 'flex flex-wrap gap-2' : 'space-y-2'}>
            {options.map((opt) => {
                const selected = value === opt.id;
                return (
                    <label
                        key={opt.id}
                        className={`group flex cursor-pointer items-center transition ${
                            inline
                                ? `inline-flex rounded-xl border px-2.5 py-1.5 text-xs font-medium sm:px-3 sm:py-2 sm:text-sm ${
                                      selected
                                          ? 'border-transparent bg-slate-950 text-white shadow-md'
                                          : 'border-gray-200 bg-white text-slate-700 hover:border-primary-300'
                                  }`
                                : `justify-between rounded-2xl border px-4 py-3 text-sm font-medium ${
                                      selected
                                          ? 'border-transparent bg-slate-950 text-white shadow-lg'
                                          : 'border-gray-200 bg-white text-slate-700 hover:border-primary-300'
                                  }`
                        }`}
                    >
                        {inline ? (
                            <>
                                <input
                                    type="radio"
                                    name={name}
                                    value={opt.id}
                                    checked={selected}
                                    onChange={() => onChange(opt.id)}
                                    className="sr-only"
                                />
                                {opt.label}
                            </>
                        ) : (
                            <>
                                <span className="flex items-center gap-3">
                                    <span
                                        className={`h-7 w-1 rounded-full ${selected ? 'bg-primary-500' : 'bg-transparent'}`}
                                    />
                                    <span>{opt.label}</span>
                                </span>
                                <input
                                    type="radio"
                                    name={name}
                                    value={opt.id}
                                    checked={selected}
                                    onChange={() => onChange(opt.id)}
                                    className="sr-only"
                                />
                            </>
                        )}
                    </label>
                );
            })}
        </div>
    </div>
);

type CheckboxCardGroupProps = {
    label: string;
    options: Array<{
        id: keyof StockBalanceCheckboxFlags;
        label: string;
    }>;
    values: StockBalanceCheckboxFlags;
    onChange: (patch: Partial<StockBalanceCheckboxFlags>) => void;
};

export type StockBalanceCheckboxFlags = {
    excludeOnhAlloZero: boolean;
    excludeConsumables: boolean;
    hideAccountingValue: boolean;
};

export const CheckboxCardGroup = ({
    label,
    options,
    values,
    onChange,
}: CheckboxCardGroupProps) => (
    <div className="space-y-2">
        <div className="ml-1 text-sm font-medium text-gray-700">{label}</div>
        <div className="space-y-2">
            {options.map((opt) => {
                const selected = values[opt.id];
                return (
                    <label
                        key={opt.id}
                        className={`group flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                            selected
                                ? 'border-primary-200 bg-primary-50 text-primary-800 shadow-sm'
                                : 'border-gray-200 bg-white text-slate-700 hover:border-primary-300'
                        }`}
                    >
                        <span className="flex items-center gap-3">
                            <span
                                className={`h-7 w-1 rounded-full ${selected ? 'bg-primary-500' : 'bg-transparent'}`}
                            />
                            <span>{opt.label}</span>
                        </span>
                        <input
                            type="checkbox"
                            checked={selected}
                            onChange={(e) => onChange({ [opt.id]: e.target.checked })}
                            className="sr-only"
                        />
                    </label>
                );
            })}
        </div>
    </div>
);
