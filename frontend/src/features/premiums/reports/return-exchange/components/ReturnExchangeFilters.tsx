import { FormField, FormSection, InputField, LookupField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { RETURN_FROM_OPTIONS, type ReturnExchangeFilter } from '@/regionAPI/pr/pageHooks/reports_return-exchange/constants';
import { SelectionCardGroup } from '../../stock-balance/components/SelectionCardGroup';

type ReturnExchangeFiltersProps = {
    filters: ReturnExchangeFilter;
    onChange: (filters: ReturnExchangeFilter) => void;
    onLookupBranch: () => void;
};

const ReturnExchangeFilters = ({
    filters,
    onChange,
    onLookupBranch,
}: ReturnExchangeFiltersProps) => {
    const set = (patch: Partial<ReturnExchangeFilter>) => onChange({ ...filters, ...patch });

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

                        <FormField label="รหัสลูกค้า">
                            <InputField
                                value={filters.customerId}
                                placeholder="รหัสลูกค้า"
                                onChange={(e) => set({ customerId: e.target.value })}
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormField label="จากวันที่คืน">
                            <DatePicker
                                value={filters.fromReturnDate}
                                onChange={(value) => set({ fromReturnDate: value })}
                            />
                        </FormField>

                        <FormField label="ถึงวันที่">
                            <DatePicker
                                value={filters.toReturnDate}
                                onChange={(value) => set({ toReturnDate: value })}
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormField label="รหัสสินค้า">
                            <InputField
                                value={filters.productCode}
                                placeholder="รหัสสินค้า"
                                onChange={(e) => set({ productCode: e.target.value })}
                            />
                        </FormField>

                        <FormField label="รหัสพนักงาน">
                            <InputField
                                value={filters.staffCode}
                                placeholder="รหัสพนักงาน"
                                onChange={(e) => set({ staffCode: e.target.value })}
                            />
                        </FormField>
                    </div>
                </div>
            </FormSection>

            <div className="border-t border-gray-200 pt-6">
                <SelectionCardGroup
                    label="รายงานเฉพาะที่รับคืนจาก"
                    name="returnFrom"
                    value={filters.returnFrom}
                    options={RETURN_FROM_OPTIONS}
                    onChange={(returnFrom) => set({ returnFrom })}
                    inline
                />
            </div>

            <div className="border-t border-gray-200 pt-6">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                    <input
                        type="checkbox"
                        checked={filters.notIssuedTaxInvoice}
                        onChange={(e) => set({ notIssuedTaxInvoice: e.target.checked })}
                        className="w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                    />
                    <span className="text-sm font-semibold text-gray-700">รับคืนยังไม่ได้ออกใบกำกับภาษี</span>
                </label>
            </div>
        </div>
    );
};

export default ReturnExchangeFilters;
