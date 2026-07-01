import { FormField, FormSection, InputField, LookupField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { PRODUCT_CODE_HINT, type MovementReportFilter } from '@/regionAPI/pr/pageHooks/reports_movement/constants';

type MovementReportFiltersProps = {
    filters: MovementReportFilter;
    onChange: (filters: MovementReportFilter) => void;
    onLookupProductGroup: () => void;
    onLookupBranch: () => void;
    onLookupFromProduct: () => void;
};

const MovementReportFilters = ({
    filters,
    onChange,
    onLookupProductGroup,
    onLookupBranch,
    onLookupFromProduct,
}: MovementReportFiltersProps) => {
    const set = (patch: Partial<MovementReportFilter>) => onChange({ ...filters, ...patch });

    return (
        <div className="space-y-8">
            <FormSection title="เงื่อนไขรายงาน" cols={1}>
                <div className="grid grid-cols-1 gap-6">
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

                    <p className="text-center text-xs font-medium text-gray-400">{PRODUCT_CODE_HINT}</p>
                </div>
            </FormSection>
        </div>
    );
};

export default MovementReportFilters;
