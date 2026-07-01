import { TbSearch } from 'react-icons/tb';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import SegmentedControl from '@/components/forms/SegmentedControl';
import DatePicker from '@/components/forms/DatePicker';
import type { ProductMovementFilter } from '@/regionAPI/pr/pageHooks/inquiry_product-movement/constants';

type ProductMovementFiltersProps = {
    filters: ProductMovementFilter;
    onChange: (filters: ProductMovementFilter) => void;
    onSearch: () => void;
    onLookupBranch: () => void;
    onLookupProduct: () => void;
};

const ProductMovementFilters = ({
    filters,
    onChange,
    onSearch,
    onLookupBranch,
    onLookupProduct,
}: ProductMovementFiltersProps) => {
    const set = (patch: Partial<ProductMovementFilter>) =>
        onChange({ ...filters, ...patch });

    return (
        <div className="bg-white rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm p-4 sm:p-6 lg:p-8">
            <FormSection title="เงื่อนไขการสอบถาม" cols={1}>
                <div className="grid grid-cols-1 gap-6">
                    <FormField label="รหัสสาขา" required>
                        <div className="grid grid-cols-[120px_1fr] gap-3">
                            <InputField
                                value={filters.branchCode}
                                placeholder="รหัส"
                                onChange={(e) =>
                                    set({ branchCode: e.target.value })
                                }
                            />
                            <LookupField
                                hideLabel
                                value={filters.branchName}
                                placeholder="ชื่อสาขา"
                                onClick={onLookupBranch}
                            />
                        </div>
                    </FormField>

                    <FormField label="รหัสสินค้า">
                        <div className="grid grid-cols-[160px_1fr] gap-3">
                            <LookupField
                                hideLabel
                                value={filters.productCode}
                                placeholder="รหัสสินค้า"
                                onClick={onLookupProduct}
                            />
                            <InputField
                                value={filters.productName}
                                placeholder="ชื่อสินค้า"
                                readOnly
                                disabled
                            />
                        </div>
                    </FormField>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                    <FormField label="Option">
                        <SegmentedControl
                            layout="vertical"
                            value={filters.reportOption}
                            onChange={(value: string) =>
                                set({ reportOption: value as ProductMovementFilter['reportOption'] })
                            }
                            options={[
                                {
                                    label: 'รายงานตามยอดจ่ายได้',
                                    value: 'payable',
                                },
                                {
                                    label: 'รายงานตามยอดคงเหลือ',
                                    value: 'balance',
                                },
                            ]}
                        />
                    </FormField>

                    <div className="flex justify-end pt-2">
                        <button
                            type="button"
                            onClick={onSearch}
                            className="flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 sm:px-6 lg:px-8 text-sm font-semibold text-white transition-colors hover:bg-primary-600 active:scale-95"
                        >
                            <TbSearch size={18} />
                            ค้นหา
                        </button>
                    </div>
                </div>
            </FormSection>
        </div>
    );
};

export default ProductMovementFilters;
