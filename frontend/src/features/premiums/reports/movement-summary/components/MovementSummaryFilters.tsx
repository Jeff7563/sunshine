import { FormField, FormSection, LookupField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { type MovementSummaryFilter } from '@/regionAPI/pr/pageHooks/reports_movement-summary/constants';

type MovementSummaryFiltersProps = {
    filters: MovementSummaryFilter;
    onChange: (filters: MovementSummaryFilter) => void;
    onLookupBranch: () => void;
};

const MovementSummaryFilters = ({
    filters,
    onChange,
    onLookupBranch,
}: MovementSummaryFiltersProps) => {
    const set = (patch: Partial<MovementSummaryFilter>) => onChange({ ...filters, ...patch });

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
                </div>
            </FormSection>
        </div>
    );
};

export default MovementSummaryFilters;
