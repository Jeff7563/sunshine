import { TbSearch } from 'react-icons/tb';
import { FormSection, FormField, LookupField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { FILTER_HINT, type StockInTransitFilter } from '@/regionAPI/pr/pageHooks/inquiry_stock-in-transit/constants';

type StockInTransitFiltersProps = {
    filters: StockInTransitFilter;
    onChange: (filters: StockInTransitFilter) => void;
    onSearch: () => void;
    onLookupFromBranch: () => void;
    onLookupToBranch: () => void;
    onLookupProductFrom: () => void;
    onLookupProductTo: () => void;
};

const StockInTransitFilters = ({
    filters,
    onChange,
    onSearch,
    onLookupFromBranch,
    onLookupToBranch,
    onLookupProductFrom,
    onLookupProductTo,
}: StockInTransitFiltersProps) => {
    const set = (patch: Partial<StockInTransitFilter>) =>
        onChange({ ...filters, ...patch });

    return (
        <div className="bg-white rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm p-4 sm:p-6 lg:p-8">
            <FormSection title="เงื่อนไขการสอบถาม" cols={2}>
                <FormField label="สาขาโอนย้าย">
                    <LookupField
                        hideLabel
                        value={
                            filters.fromBranchCode
                                ? `${filters.fromBranchCode}${filters.fromBranchName ? ` - ${filters.fromBranchName}` : ''}`
                                : ''
                        }
                        placeholder="เลือกสาขาโอนย้าย"
                        onClick={onLookupFromBranch}
                    />
                </FormField>

                <FormField label="สาขารับโอน">
                    <LookupField
                        hideLabel
                        value={
                            filters.toBranchCode
                                ? `${filters.toBranchCode}${filters.toBranchName ? ` - ${filters.toBranchName}` : ''}`
                                : ''
                        }
                        placeholder="เลือกสาขารับโอน"
                        onClick={onLookupToBranch}
                    />
                </FormField>

                <FormField label="จากรหัสสินค้า">
                    <LookupField
                        hideLabel
                        value={filters.productFromCode}
                        placeholder="จากรหัสสินค้า"
                        onClick={onLookupProductFrom}
                    />
                </FormField>

                <FormField label="ถึงรหัสสินค้า">
                    <LookupField
                        hideLabel
                        value={filters.productToCode}
                        placeholder="ถึงรหัสสินค้า"
                        onClick={onLookupProductTo}
                    />
                </FormField>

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
            </FormSection>

            <p className="mt-2 text-center text-sm text-slate-500">{FILTER_HINT}</p>

            <div className="mt-6 flex justify-end">
                <button
                    type="button"
                    onClick={onSearch}
                    className="flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 sm:px-6 lg:px-8 text-sm font-semibold text-white transition-colors hover:bg-primary-600 active:scale-95"
                >
                    <TbSearch size={18} />
                    ค้นหา
                </button>
            </div>
        </div>
    );
};

export default StockInTransitFilters;
