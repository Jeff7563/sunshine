import { TbSearch } from 'react-icons/tb';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import type { StockBalanceFilter } from '@/regionAPI/pr/pageHooks/inquiry_stock-balance/constants';

type StockBalanceFiltersProps = {
    filters: StockBalanceFilter;
    onChange: (filters: StockBalanceFilter) => void;
    onSearch: () => void;
    onLookupBranch: () => void;
    onLookupPart: () => void;
    onLookupBrand: () => void;
    onLookupGroup: () => void;
};

const StockBalanceFilters = ({
    filters,
    onChange,
    onSearch,
    onLookupBranch,
    onLookupPart,
    onLookupBrand,
    onLookupGroup,
}: StockBalanceFiltersProps) => {
    const set = (patch: Partial<StockBalanceFilter>) =>
        onChange({ ...filters, ...patch });

    return (
        <div className="bg-white rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm p-4 sm:p-6 lg:p-8">
            <FormSection title="เงื่อนไขการสอบถาม" cols={1}>
                <div className="grid grid-cols-1 gap-6">
                    <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_120px_120px_auto]">
                        <FormField label="รหัสสาขา">
                            <LookupField
                                hideLabel
                                value={
                                    filters.branchCode
                                        ? `${filters.branchCode}${filters.branchName ? ` - ${filters.branchName}` : ''}`
                                        : ''
                                }
                                placeholder="เลือกรหัสสาขา"
                                onClick={onLookupBranch}
                            />
                        </FormField>

                        <FormField label="สต็อก ณ เดือน">
                            <InputField
                                type="number"
                                min={1}
                                max={12}
                                value={filters.stockMonth}
                                onChange={(e) =>
                                    set({ stockMonth: Number(e.target.value) || 1 })
                                }
                            />
                        </FormField>

                        <FormField label="ปี">
                            <InputField
                                type="number"
                                min={2000}
                                max={2100}
                                value={filters.stockYear}
                                onChange={(e) =>
                                    set({ stockYear: Number(e.target.value) || filters.stockYear })
                                }
                            />
                        </FormField>

                        <button
                            type="button"
                            onClick={onSearch}
                            className="flex h-[42px] items-center justify-center gap-2 rounded-xl bg-primary-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-600 active:scale-95"
                        >
                            <TbSearch size={18} />
                            ค้นหา
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <FormField label="รหัสอะไหล่">
                            <LookupField
                                hideLabel
                                value={filters.partCode}
                                placeholder="เลือกรหัสอะไหล่"
                                onClick={onLookupPart}
                            />
                        </FormField>

                        <FormField label="รหัสยี่ห้อ">
                            <LookupField
                                hideLabel
                                value={filters.brandCode}
                                placeholder="เลือกรหัสยี่ห้อ"
                                onClick={onLookupBrand}
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <FormField label="รหัสกลุ่ม">
                            <LookupField
                                hideLabel
                                value={filters.groupCode}
                                placeholder="เลือกรหัสกลุ่ม"
                                onClick={onLookupGroup}
                            />
                        </FormField>

                        <FormField label="ชื่อสินค้า">
                            <InputField
                                value={filters.productName}
                                placeholder="ระบุชื่อสินค้า"
                                onChange={(e) => set({ productName: e.target.value })}
                            />
                        </FormField>
                    </div>
                </div>
            </FormSection>
        </div>
    );
};

export default StockBalanceFilters;
