import { FormField, FormSection, InputField, LookupField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { type GiveawaySalesReportFilter } from '@/regionAPI/pr/pageHooks/reports_giveaway-sales/constants';

type GiveawaySalesReportFiltersProps = {
    filters: GiveawaySalesReportFilter;
    onChange: (filters: GiveawaySalesReportFilter) => void;
    onLookupBranch: () => void;
    onLookupCustomer: () => void;
    onLookupFromProduct: () => void;
    onLookupFromProductGroup: () => void;
    onLookupBrand: () => void;
};

const GiveawaySalesReportFilters = ({
    filters,
    onChange,
    onLookupBranch,
    onLookupCustomer,
    onLookupFromProduct,
    onLookupFromProductGroup,
    onLookupBrand,
}: GiveawaySalesReportFiltersProps) => {
    const set = (patch: Partial<GiveawaySalesReportFilter>) => onChange({ ...filters, ...patch });

    return (
        <FormSection title="เงื่อนไขรายงาน" cols={1}>
            <div className="grid grid-cols-1 gap-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

                    <FormField label="รหัสลูกค้า">
                        <LookupField
                            hideLabel
                            value={
                                filters.customerCode
                                    ? `${filters.customerCode}${filters.customerName ? ` - ${filters.customerName}` : ''}`
                                    : ''
                            }
                            placeholder="รหัสลูกค้า"
                            onClick={onLookupCustomer}
                        />
                    </FormField>
                </div>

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

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField label="จากกลุ่มสินค้า">
                        <LookupField
                            hideLabel
                            value={
                                filters.fromProductGroupCode
                                    ? `${filters.fromProductGroupCode}${filters.fromProductGroupName ? ` - ${filters.fromProductGroupName}` : ''}`
                                    : ''
                            }
                            placeholder="จากกลุ่มสินค้า"
                            onClick={onLookupFromProductGroup}
                        />
                    </FormField>

                    <FormField label="ถึงกลุ่มสินค้า">
                        <InputField
                            value={filters.toProductGroupCode}
                            placeholder="ถึงกลุ่มสินค้า"
                            onChange={(e) => set({ toProductGroupCode: e.target.value })}
                        />
                    </FormField>
                </div>

                <FormField label="รหัสยี่ห้อสินค้า">
                    <LookupField
                        hideLabel
                        value={
                            filters.brandCode
                                ? `${filters.brandCode}${filters.brandName ? ` - ${filters.brandName}` : ''}`
                                : ''
                        }
                        placeholder="รหัสยี่ห้อสินค้า"
                        onClick={onLookupBrand}
                    />
                </FormField>
            </div>
        </FormSection>
    );
};

export default GiveawaySalesReportFilters;
