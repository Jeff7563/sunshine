import { FormField, FormSection, InputField, LookupField } from '@/components';
import { type NonMovingReportFilter } from '@/regionAPI/pr/pageHooks/reports_non-moving/constants';

type NonMovingReportFiltersProps = {
    filters: NonMovingReportFilter;
    onChange: (filters: NonMovingReportFilter) => void;
    onLookupProductGroup: () => void;
};

const NonMovingReportFilters = ({
    filters,
    onChange,
    onLookupProductGroup,
}: NonMovingReportFiltersProps) => {
    const set = (patch: Partial<NonMovingReportFilter>) => onChange({ ...filters, ...patch });

    return (
        <FormSection title="เงื่อนไขรายงาน" cols={1}>
            <div className="grid grid-cols-1 gap-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField label="รหัสกลุ่มสินค้า">
                        <LookupField
                            hideLabel
                            value={
                                filters.productGroupCode
                                    ? `${filters.productGroupCode}${filters.productGroupName ? ` - ${filters.productGroupName}` : ''}`
                                    : ''
                            }
                            placeholder="รหัสกลุ่มสินค้า"
                            onClick={onLookupProductGroup}
                        />
                    </FormField>

                    <FormField label="ถึงรหัสสินค้า">
                        <InputField
                            hideLabel
                            value={filters.toProductCode}
                            placeholder="ถึงรหัสสินค้า"
                            onChange={(e) => set({ toProductCode: e.target.value })}
                        />
                    </FormField>
                </div>

                <FormField label="ช่วงระยะเวลาที่ไม่เคลื่อนไหวมากกว่า">
                    <div className="flex items-center gap-3">
                        <InputField
                            hideLabel
                            type="number"
                            min={0}
                            value={filters.idleMonths}
                            onChange={(e) =>
                                set({
                                    idleMonths: Number(e.target.value) || 0,
                                })
                            }
                            className="max-w-[160px]"
                        />
                        <span className="text-sm font-medium text-gray-600">เดือน</span>
                    </div>
                </FormField>
            </div>
        </FormSection>
    );
};

export default NonMovingReportFilters;
