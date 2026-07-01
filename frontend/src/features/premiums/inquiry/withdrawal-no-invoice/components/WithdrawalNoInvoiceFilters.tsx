import { TbSearch } from 'react-icons/tb';
import { FormSection, FormField, LookupField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { EDIT_STATUS_HINT, type WithdrawalNoInvoiceFilter } from '@/regionAPI/pr/pageHooks/inquiry_withdrawal-no-invoice/constants';

type WithdrawalNoInvoiceFiltersProps = {
    filters: WithdrawalNoInvoiceFilter;
    onChange: (filters: WithdrawalNoInvoiceFilter) => void;
    onSearch: () => void;
    onLookupBranch: () => void;
};

const WithdrawalNoInvoiceFilters = ({
    filters,
    onChange,
    onSearch,
    onLookupBranch,
}: WithdrawalNoInvoiceFiltersProps) => {
    const set = (patch: Partial<WithdrawalNoInvoiceFilter>) =>
        onChange({ ...filters, ...patch });

    return (
        <div className="bg-white rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm p-4 sm:p-6 lg:p-8">
            <FormSection title="เงื่อนไขการสอบถาม" cols={1}>
                <div className="grid grid-cols-1 gap-6">
                    <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-[1fr_180px_180px_auto]">
                        <FormField label="รหัสสาขา">
                            <LookupField
                                hideLabel
                                value={
                                    filters.branchCode
                                        ? `${filters.branchCode}${filters.branchName ? ` - ${filters.branchName}` : ''}`
                                        : ''
                                }
                                placeholder="เลือกรหัสสาขา"
                                onClick={onLookupBranch}
                            />
                        </FormField>

                        <FormField label="ระหว่างวันที่">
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

                        <button
                            type="button"
                            onClick={onSearch}
                            className="flex h-[42px] items-center justify-center gap-2 rounded-xl bg-primary-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-600 active:scale-95"
                        >
                            <TbSearch size={18} />
                            Query
                        </button>
                    </div>

                    <p className="text-sm text-slate-500">{EDIT_STATUS_HINT}</p>

                    <label className="flex w-fit cursor-pointer items-center gap-2.5">
                        <input
                            type="checkbox"
                            checked={filters.sortByJob}
                            onChange={(e) => set({ sortByJob: e.target.checked })}
                            className="h-4 w-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                        />
                        <span className="text-sm font-medium text-slate-700">เรียงตาม Job</span>
                    </label>
                </div>
            </FormSection>
        </div>
    );
};

export default WithdrawalNoInvoiceFilters;
