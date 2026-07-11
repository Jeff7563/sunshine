import { useMemo } from 'react';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import type { useCreditApprovalForm } from '@/regionAPI/sl/sl_sales_installment/hooks/useCreditApprovalForm';
import type { CreditRequestRow } from '@/regionAPI/sl/sl_sales_installment/types';
import { CreditApprovalFilterBar } from './CreditApprovalFilterBar';
import { CreditApprovalListTab } from './CreditApprovalListTab';
import { CreditApprovalLookupModals } from './CreditApprovalLookupModals';

type ApprovalForm = ReturnType<typeof useCreditApprovalForm>;

interface CreditApprovalListSectionProps {
  form: ApprovalForm;
  rows: CreditRequestRow[];
  selectedId: number | null;
  onSelect: (row: CreditRequestRow) => void;
  loading?: boolean;
}

export const CreditApprovalListSection = ({
  form,
  rows,
  selectedId,
  onSelect,
  loading,
}: CreditApprovalListSectionProps) => {
  const { items: branches } = useSetupBranch();

  const branchData = useMemo(
    () =>
      branches
        .filter((b) => b.is_active !== false)
        .map((b) => ({
          code: b.branch_code,
          name: b.branch_name,
        })),
    [branches],
  );

  const {
    filters,
    setFilters,
    statusFilter,
    setStatusFilter,
    handleSearch,
    searching,
    modals,
    setModal,
    customerLookupData,
    allRows,
    selectionHint,
  } = form;

  return (
    <div className="flex flex-col gap-4 -m-6">
      <CreditApprovalFilterBar
        filters={filters}
        onChange={setFilters}
        onSearch={() => void handleSearch()}
        searching={searching}
        onOpenModal={(key) => setModal(key, true)}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        selectionHint={selectionHint}
      />

      <div className="px-6 pb-6">
        <CreditApprovalListTab
          rows={rows}
          selectedId={selectedId}
          onSelect={onSelect}
          loading={loading}
        />
      </div>

      <CreditApprovalLookupModals
        modals={modals}
        setModal={setModal}
        branchData={branchData}
        customerData={customerLookupData}
        creditRequestData={allRows}
        onSelectBranch={(row) => setFilters({ branchCode: row.code, branchName: row.name })}
        onSelectCustomer={(row) => setFilters({ customerCode: row.code, customerName: row.name })}
        onSelectCreditRequest={(row) =>
          setFilters({
            creditRequestNo: row.creditRequestNo,
            requestDate: row.requestDate?.split('T')[0] ?? '',
            customerCode: row.raw?.customer_code || '',
            customerName: row.customerName,
            branchCode: row.branchCode,
            branchName: row.raw?.branch_name || '',
          })
        }
      />
    </div>
  );
};
