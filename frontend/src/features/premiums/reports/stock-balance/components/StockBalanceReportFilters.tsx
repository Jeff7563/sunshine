import { FormField, FormSection, InputField, LookupField } from '@/components';
import { REPORT_SCOPE_OPTIONS, THAI_MONTHS, type StockBalanceReportFilter } from '@/regionAPI/pr/pageHooks/reports_stock-balance/constants';
import { SelectionCardGroup } from './SelectionCardGroup';

type StockBalanceReportFiltersProps = {
    filters: StockBalanceReportFilter;
    onChange: (filters: StockBalanceReportFilter) => void;
    onLookupBranch: () => void;
    onLookupProductGroup: () => void;
    onLookupFromProduct: () => void;
    onLookupVendor: () => void;
    onLookupBrand: () => void;
};

const StockBalanceReportFilters = ({
    filters,
    onChange,
    onLookupBranch,
    onLookupProductGroup,
    onLookupFromProduct,
    onLookupVendor,
    onLookupBrand,
}: StockBalanceReportFiltersProps) => {
    const set = (patch: Partial<StockBalanceReportFilter>) =>
        onChange({ ...filters, ...patch });

    return (
        <div className="space-y-8">
            <FormSection title="เงื่อนไขรายงาน" cols={1}>
                <div className="grid grid-cols-1 gap-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <FormField label="สาขา">
                            <LookupField
                                hideLabel
                                value={
                                    filters.branchCode
                                        ? `${filters.branchCode}${filters.branchName ? ` - ${filters.branchName}` : ''}`
                                        : ''
                                }
                                placeholder="รหัสสาขา"
                                onClick={onLookupBranch}
                            />
                        </FormField>

                        <FormField label="กลุ่มสินค้า">
                            <LookupField
                                hideLabel
                                value={
                                    filters.productGroupCode
                                        ? `${filters.productGroupCode}${filters.productGroupName ? ` - ${filters.productGroupName}` : ''}`
                                        : ''
                                }
                                placeholder="กลุ่มสินค้า"
                                onClick={onLookupProductGroup}
                            />
                        </FormField>

                        <FormField label="ณ เดือน">
                            <select
                                value={filters.asOfMonth}
                                onChange={(e) => set({ asOfMonth: Number(e.target.value) })}
                                className="h-[42px] w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-primary-500"
                            >
                                {THAI_MONTHS.map((month, index) => (
                                    <option key={month} value={index + 1}>
                                        {month}
                                    </option>
                                ))}
                            </select>
                        </FormField>

                        <FormField label="ปี ค.ศ.">
                            <InputField
                                type="number"
                                min={2000}
                                max={2100}
                                value={filters.asOfYear}
                                onChange={(e) =>
                                    set({
                                        asOfYear: Number(e.target.value) || filters.asOfYear,
                                    })
                                }
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormField label="จากรหัสสินค้า">
                            <LookupField
                                hideLabel
                                value={filters.fromProductCode}
                                placeholder="จากรหัสสินค้า"
                                onClick={onLookupFromProduct}
                            />
                        </FormField>

                        <FormField label="ถึงรหัสสินค้า">
                            <InputField
                                value={filters.toProductCode}
                                placeholder="ถึงรหัสสินค้า"
                                onChange={(e) => set({ toProductCode: e.target.value })}
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
                        <FormField label="สถานที่เก็บ">
                            <InputField
                                value={filters.storageLocation}
                                placeholder="สถานที่เก็บ"
                                onChange={(e) => set({ storageLocation: e.target.value })}
                            />
                        </FormField>

                        <FormField label="Vendor">
                            <LookupField
                                hideLabel
                                value={
                                    filters.vendorCode
                                        ? `${filters.vendorCode}${filters.vendorName ? ` - ${filters.vendorName}` : ''}`
                                        : ''
                                }
                                placeholder="Vendor"
                                onClick={onLookupVendor}
                            />
                        </FormField>

                        <FormField label="ราคาขายระดับ (1-4)">
                            <InputField
                                type="number"
                                min={1}
                                max={4}
                                value={filters.priceLevel}
                                onChange={(e) => {
                                    const level = Number(e.target.value);
                                    if (level >= 1 && level <= 4) {
                                        set({ priceLevel: level });
                                    }
                                }}
                            />
                        </FormField>

                        <FormField label="รุ่น">
                            <InputField
                                value={filters.model}
                                placeholder="รุ่น"
                                onChange={(e) => set({ model: e.target.value })}
                            />
                        </FormField>

                        <FormField label="ยี่ห้อสินค้า">
                            <LookupField
                                hideLabel
                                value={
                                    filters.brandCode
                                        ? `${filters.brandCode}${filters.brandName ? ` - ${filters.brandName}` : ''}`
                                        : ''
                                }
                                placeholder="ยี่ห้อสินค้า"
                                onClick={onLookupBrand}
                            />
                        </FormField>
                    </div>
                </div>
            </FormSection>

            <div className="border-t border-gray-200 pt-6">
                <SelectionCardGroup
                    label="ต้องการรายงานเฉพาะ"
                    name="reportScope"
                    value={filters.reportScope}
                    options={REPORT_SCOPE_OPTIONS}
                    onChange={(reportScope) => set({ reportScope })}
                    inline
                />
            </div>
        </div>
    );
};

export default StockBalanceReportFilters;
