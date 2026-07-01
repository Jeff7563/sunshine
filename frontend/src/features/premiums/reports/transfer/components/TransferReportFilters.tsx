import { FormField, FormSection, InputField, LookupField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { REPORT_SCOPE_OPTIONS, type TransferReportFilter } from '@/regionAPI/pr/pageHooks/reports_transfer/constants';
import { SelectionCardGroup } from '../../stock-balance/components/SelectionCardGroup';

type TransferReportFiltersProps = {
    filters: TransferReportFilter;
    onChange: (filters: TransferReportFilter) => void;
    onLookupBranch: () => void;
    onLookupFromWarehouse: () => void;
    onLookupToWarehouse: () => void;
    onLookupFromProduct: () => void;
    onLookupProductGroup: () => void;
};

const TransferReportFilters = ({
    filters,
    onChange,
    onLookupBranch,
    onLookupFromWarehouse,
    onLookupToWarehouse,
    onLookupFromProduct,
    onLookupProductGroup,
}: TransferReportFiltersProps) => {
    const set = (patch: Partial<TransferReportFilter>) => onChange({ ...filters, ...patch });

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

                        <FormField label="คลังต้นทาง">
                            <LookupField
                                hideLabel
                                value={
                                    filters.fromWarehouseCode
                                        ? `${filters.fromWarehouseCode}${filters.fromWarehouseName ? ` - ${filters.fromWarehouseName}` : ''}`
                                        : ''
                                }
                                placeholder="คลังต้นทาง"
                                onClick={onLookupFromWarehouse}
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormField label="คลังปลายทาง">
                            <LookupField
                                hideLabel
                                value={
                                    filters.toWarehouseCode
                                        ? `${filters.toWarehouseCode}${filters.toWarehouseName ? ` - ${filters.toWarehouseName}` : ''}`
                                        : ''
                                }
                                placeholder="คลังปลายทาง"
                                onClick={onLookupToWarehouse}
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

export default TransferReportFilters;
