import { FormField, FormSection, InputField, LookupField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { REPORT_SCOPE_OPTIONS, type ReceiveReportFilter } from '@/regionAPI/pr/pageHooks/reports_receive/constants';
import { SelectionCardGroup } from '../../stock-balance/components/SelectionCardGroup';

type ReceiveReportFiltersProps = {
    filters: ReceiveReportFilter;
    onChange: (filters: ReceiveReportFilter) => void;
    onLookupBranch: () => void;
    onLookupCreditor: () => void;
    onLookupFromProduct: () => void;
    onLookupProductGroup: () => void;
};

const ReceiveReportFilters = ({
    filters,
    onChange,
    onLookupBranch,
    onLookupCreditor,
    onLookupFromProduct,
    onLookupProductGroup,
}: ReceiveReportFiltersProps) => {
    const set = (patch: Partial<ReceiveReportFilter>) => onChange({ ...filters, ...patch });

    return (
        <div className="space-y-8">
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

                        <FormField label="รหัสเจ้าหนี้">
                            <LookupField
                                hideLabel
                                value={
                                    filters.creditorCode
                                        ? `${filters.creditorCode}${filters.creditorName ? ` - ${filters.creditorName}` : ''}`
                                        : ''
                                }
                                placeholder="รหัสเจ้าหนี้"
                                onClick={onLookupCreditor}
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

            <div className="border-t border-gray-200 pt-6">
                <SelectionCardGroup
                    label="รายงานเฉพาะ"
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

export default ReceiveReportFilters;
