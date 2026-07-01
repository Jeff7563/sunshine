import { FormField, FormSection, InputField, LookupField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { type PromotionPerformanceFilter } from '@/regionAPI/pr/pageHooks/reports_promotion-performance/constants';

type PromotionPerformanceFiltersProps = {
    filters: PromotionPerformanceFilter;
    onChange: (filters: PromotionPerformanceFilter) => void;
    onLookupBranch: () => void;
};

const PromotionPerformanceFilters = ({
    filters,
    onChange,
    onLookupBranch,
}: PromotionPerformanceFiltersProps) => {
    const set = (patch: Partial<PromotionPerformanceFilter>) => onChange({ ...filters, ...patch });

    return (
        <div className="space-y-8">
            <FormSection title="เงื่อนไขรายงาน" cols={1}>
                <div className="grid grid-cols-1 gap-6">
                    <FormField label="ชื่อแคมเปญ">
                        <InputField
                            value={filters.campaignName}
                            placeholder="ระบุชื่อแคมเปญ..."
                            onChange={(e) => set({ campaignName: e.target.value })}
                        />
                    </FormField>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormField label="สาขาที่ร่วมรายการ">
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

                        <FormField label="กลุ่มลูกค้า">
                            <InputField
                                value={filters.customerGroup}
                                placeholder="ระบุกลุ่มลูกค้า..."
                                onChange={(e) => set({ customerGroup: e.target.value })}
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormField label="ยี่ห้อรถ">
                            <InputField
                                value={filters.vehicleBrand}
                                placeholder="ระบุยี่ห้อรถ..."
                                onChange={(e) => set({ vehicleBrand: e.target.value })}
                            />
                        </FormField>

                        <div className="grid grid-cols-2 gap-2">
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
                </div>
            </FormSection>
        </div>
    );
};

export default PromotionPerformanceFilters;
