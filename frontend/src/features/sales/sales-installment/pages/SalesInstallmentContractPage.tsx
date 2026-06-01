import { useState } from 'react';
import Swal from 'sweetalert2';
import { useSalesInstallmentContract } from '../hooks/useSalesInstallmentContract';
import { useSetupBranch } from '../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { usePagination } from '../../../stock/hooks/usePagination';

import { useInstallmentContractForm, emptyAccessory } from '../hooks/useInstallmentContractForm';
import { InstallmentContractTable } from '../components/SalesInstallmentContract/InstallmentContractTable';
import { InstallmentContractForm } from '../components/SalesInstallmentContract/InstallmentContractForm';
import { InstallmentLookupModals } from '../components/SalesInstallmentContract/InstallmentLookupModals';

export const PRODUCT_TYPE_OPTIONS = [
  { code: 'รถจักรยานยนต์', name: 'รถจักรยานยนต์' },
  { code: 'รถยนต์', name: 'รถยนต์' },
  { code: 'รถไฟฟ้า', name: 'รถไฟฟ้า' },
  { code: 'สกูตเตอร์', name: 'สกูตเตอร์' },
];

export const VEHICLE_STATUS_OPTIONS = [
  { code: 'พร้อมจำหน่าย', name: 'พร้อมจำหน่าย' },
  { code: 'รอนำเข้า', name: 'รอนำเข้า' },
  { code: 'จองแล้ว', name: 'จองแล้ว' },
  { code: 'ส่งมอบแล้ว', name: 'ส่งมอบแล้ว' },
];

export const PREFIX_OPTIONS = [
  { code: 'นาย', name: 'นาย' },
  { code: 'นาง', name: 'นาง' },
  { code: 'นางสาว', name: 'นางสาว' },
];

export const FINANCE_COMPANY_OPTIONS = [
  { code: 'AEON', name: 'บริษัท อิออน ธนสิน' },
  { code: 'KBANK', name: 'ธนาคารกสิกรไทย' },
  { code: 'SCB', name: 'ธนาคารไทยพาณิชย์' },
  { code: 'BAY', name: 'ธนาคารกรุงศรีอยุธยา' },
  { code: 'TTB', name: 'ธนาคาร ทีทีบี' },
  { code: 'KTC', name: 'บัตรกรุงไทย KTC' },
  { code: 'OTHER', name: 'อื่นๆ' },
];

export const LEASE_TERM_OPTIONS = [12, 18, 24, 36, 48, 60, 72].map((m) => ({
  code: String(m), name: `${m} งวด (${m / 12} ปี)`,
}));

const SalesInstallmentContractPage = () => {
  const { items, filteredItems, searchTerm, setSearchTerm, addItem, updateItem, deleteItem, completeItem } = useSalesInstallmentContract();
  const { items: branches } = useSetupBranch();
  const activeBranches = branches.filter((b) => b.is_active);

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } = usePagination(filteredItems);

  const [viewMode, setViewMode] = useState<'dashboard' | 'contract_form'>('dashboard');
  const [activeTab, setActiveTab] = useState('customer');

  const formMethods = useInstallmentContractForm(
    items, addItem, updateItem, deleteItem, completeItem, 
    (title, text, icon) => Swal.fire({ title, text, icon }),
    Swal.fire,
    setViewMode, setActiveTab
  );

  const customerLookupData = Array.from(new Map(items.filter((i) => i.customer_id).map((i) => [i.customer_id, { customer_id: i.customer_id, full_name: `${i.prefix}${i.first_name} ${i.last_name}`, phone: i.phone }])).values());
  const bookingLookupData = Array.from(new Set(items.map((i) => i.booking_no).filter(Boolean))).map((v) => ({ booking_no: v }));
  const quotationLookupData = Array.from(new Set(items.map((i) => i.quotation_no).filter(Boolean))).map((v) => ({ quotation_no: v }));
  const creditLookupData = Array.from(new Set(items.map((i) => i.credit_approval_no).filter(Boolean))).map((v) => ({ credit_approval_no: v }));
  const salespersonLookupData = Array.from(new Set(items.map((i) => i.salesperson_code).filter(Boolean))).map((v) => ({ salesperson_code: v }));
  const financeStaffLookupData = Array.from(new Set(items.map((i) => i.finance_staff_code).filter(Boolean))).map((v) => ({ finance_staff_code: v }));

  return (
    <>
      {viewMode === 'dashboard' ? (
        <div className="relative min-h-0 bg-gray-50/30 rounded-3xl p-6">
          <div className="mt-6">
            <InstallmentContractTable
              filteredItems={filteredItems}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              currentPage={currentPage}
              pageSize={pageSize}
              paginatedItems={paginatedItems}
              totalItems={totalItems}
              setCurrentPage={setCurrentPage}
              setPageSize={setPageSize}
              resetForm={formMethods.resetForm}
              setViewMode={setViewMode}
              openEdit={formMethods.openEdit}
              handleDelete={formMethods.handleDelete}
              handleComplete={formMethods.handleComplete}
            />
          </div>
        </div>
      ) : (
        <InstallmentContractForm
          {...formMethods}
          activeBranches={activeBranches}
          emptyAccessory={emptyAccessory}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setViewMode={setViewMode}
        />
      )}

      <InstallmentLookupModals
        modals={formMethods.modals}
        setModal={formMethods.setModal}
        set={formMethods.set}
        customerLookupData={customerLookupData}
        bookingLookupData={bookingLookupData}
        quotationLookupData={quotationLookupData}
        creditLookupData={creditLookupData}
        salespersonLookupData={salespersonLookupData}
        financeStaffLookupData={financeStaffLookupData}
        activeBranches={activeBranches}
      />
    </>
  );
};

export default SalesInstallmentContractPage;