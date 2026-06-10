import { useState } from 'react';
import Swal from 'sweetalert2';
import { useSalesBooking } from '../hooks/useSalesBooking';
import { useSetupBranch } from '../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { usePagination } from '../../../stock/hooks/usePagination';

import { useSalesBookingForm } from '../hooks/useSalesBookingForm';
import { SalesBookingTable } from '../components/SalesBooking/SalesBookingTable';
import { SalesBookingForm } from '../components/SalesBooking/SalesBookingForm';
import { BookingLookupModals } from '../components/SalesBooking/BookingLookupModals';

export {
  PRODUCT_TYPE_OPTIONS,
  VEHICLE_STATUS_OPTIONS,
  PREFIX_OPTIONS,
} from '../mocks/booking.mock';

const SalesBookingPage = () => {
  const { items, filteredItems, searchTerm, setSearchTerm, addItem, updateItem, deleteItem, completeItem } = useSalesBooking();
  const { items: branches } = useSetupBranch();
  const activeBranches = branches.filter((b) => b.is_active);

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } = usePagination(filteredItems);

  const [viewMode, setViewMode] = useState<'dashboard' | 'booking_form'>('booking_form');
  const [activeTab, setActiveTab] = useState<'booker_details'|'accessories'|'vehicle_details'>('booker_details');

  const formMethods = useSalesBookingForm(
    items, addItem, updateItem, deleteItem, completeItem, 
    (title, text, icon) => Swal.fire({ title, text, icon }),
    Swal.fire,
    setViewMode, setActiveTab
  );

  const customerLookupData = Array.from(new Map(items.filter((i) => i.customer_id).map((i) => [i.customer_id, { customer_id: i.customer_id, full_name: `${i.prefix}${i.first_name} ${i.last_name}`, phone: i.phone }])).values());
  const salespersonLookupData = Array.from(new Set(items.map((i) => i.salesperson_code).filter(Boolean))).map((v) => ({ salesperson_code: v }));
  const quotations = Array.from(new Set(items.map((i) => i.quotation_no).filter(Boolean))).map((v) => ({ quotation_no: v }));
  const creditApprovals = Array.from(new Set(items.map((i) => i.credit_approval_no).filter(Boolean))).map((v) => ({ credit_approval_no: v }));

  return (
    <div className="relative min-h-0">
      {viewMode === 'dashboard' ? (
        <SalesBookingTable
          filteredItems={filteredItems}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          currentPage={currentPage}
          pageSize={pageSize}
          paginatedItems={paginatedItems}
          totalItems={totalItems}
          setCurrentPage={setCurrentPage}
          setPageSize={setPageSize}
          handleNew={formMethods.handleNew}
          openEdit={formMethods.openEdit}
          handleDelete={formMethods.handleDelete}
          handleComplete={formMethods.handleComplete}
        />
      ) : (
        <SalesBookingForm
          {...formMethods}
          activeBranches={activeBranches}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setViewMode={setViewMode}
        />
      )}

      <BookingLookupModals
        modals={formMethods.modals}
        setModal={formMethods.setModal}
        set={formMethods.set}
        formData={formMethods.formData}
        customerLookupData={customerLookupData}
        salespersonLookupData={salespersonLookupData}
        activeBranches={activeBranches}
        quotations={quotations}
        creditApprovals={creditApprovals}
      />
    </div>
  );
};

export default SalesBookingPage;
