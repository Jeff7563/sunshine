import { FormField, FormSection, InputField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { WAREHOUSE_OPTIONS, type GiveawayTradeReportFilter } from '@/regionAPI/pr/pageHooks/reports_giveaway-trade/constants';

type GiveawayTradeReportFiltersProps = {
    filters: GiveawayTradeReportFilter;
    onChange: (filters: GiveawayTradeReportFilter) => void;
};

const selectClassName =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-200';

const GiveawayTradeReportFilters = ({
    filters,
    onChange,
}: GiveawayTradeReportFiltersProps) => {
    const set = (patch: Partial<GiveawayTradeReportFilter>) => onChange({ ...filters, ...patch });

    return (
        <div className="space-y-8">
            <FormSection title="เงื่อนไขรายงาน" cols={1}>
                <div className="grid grid-cols-1 gap-6">
                    <FormField label="ค้นหา">
                        <InputField
                            hideLabel
                            value={filters.search}
                            placeholder="ค้นหาชื่อรายการ, รหัส หรือผู้ทำรายการ..."
                            onChange={(e) => set({ search: e.target.value })}
                        />
                    </FormField>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormField label="จากวันที่">
                            <DatePicker
                                value={filters.fromDate}
                                onChange={(value) => set({ fromDate: value })}
                            />
                        </FormField>

                        <FormField label="ถึงวันที่">
                            <DatePicker
                                value={filters.toDate}
                                onChange={(value) => set({ toDate: value })}
                            />
                        </FormField>
                    </div>

                    <FormField label="คลัง/สาขา">
                        <select
                            value={filters.warehouse}
                            onChange={(e) => set({ warehouse: e.target.value as GiveawayTradeReportFilter['warehouse'] })}
                            className={selectClassName}
                        >
                            {WAREHOUSE_OPTIONS.map((opt) => (
                                <option key={opt.id || 'all'} value={opt.id}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </FormField>
                </div>
            </FormSection>
        </div>
    );
};

export default GiveawayTradeReportFilters;
