import { FormField, FormSection, LookupField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import type { AdjustmentReportFilter } from '@/regionAPI/pr/pageHooks/reports_adjustment/constants';

type AdjustmentReportFiltersProps = {
    filters: AdjustmentReportFilter;
    onChange: (filters: AdjustmentReportFilter) => void;
    onLookupBranch: () => void;
    onLookupProductGroup: () => void;
};

const AdjustmentReportFilters = ({
    filters,
    onChange,
    onLookupBranch,
    onLookupProductGroup,
}: AdjustmentReportFiltersProps) => {
    const set = (patch: Partial<AdjustmentReportFilter>) => onChange({ ...filters, ...patch });

    return (
        <div className="space-y-8">
            <FormSection title="เงื่อนไขรายงาน" cols={1}>
                <div className="grid grid-cols-1 gap-6">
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
                </div>
            </FormSection>
        </div>
    );
};

export default AdjustmentReportFilters;
