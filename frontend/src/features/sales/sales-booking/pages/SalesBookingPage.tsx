import { useState, useEffect } from 'react';

import { useSalesBooking, useSalesBookingForm } from '@/regionAPI/sl/sl_sales_booking';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { SalesBookingForm } from '../components/SalesBooking/SalesBookingForm';
import { BookingLookupModals } from '../components/SalesBooking/BookingLookupModals';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { useLocation, useSearchParams } from 'react-router-dom';

const SalesBookingPage = () => {
  const { items, addItem, updateItem, deleteItem, completeItem } = useSalesBooking();
  const { items: branches } = useSetupBranch();
  const activeBranches = branches.filter((b) => b.is_active);
  const location = useLocation();

  const [activeTab, setActiveTab] = useState<'booker_details' | 'accessories' | 'vehicle_details'>('booker_details');

  const formMethods = useSalesBookingForm(
    items, addItem, updateItem, deleteItem, completeItem,
    setActiveTab,
  );

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: formMethods.isTransactionActive || Boolean(formMethods.editingId),
    onConfirmLeave: () => {
      formMethods.setIsTransactionActive(false);
      formMethods.resetForm();
    },
    backUrl: '/sales/booking/history',
  });

  const { openEdit, loadDraft } = formMethods;
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (location.state?.editItem) {
      const editId = location.state.editItem.id;
      if (editId) openEdit(editId);
    }
  }, [location.state, openEdit]);

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const customerLookupData = Array.from(new Map(items.filter((i) => i.customer_id).map((i) => [i.customer_id, { customer_id: i.customer_id, full_name: `${i.prefix}${i.first_name} ${i.last_name}` }])).values());
  const salespersonLookupData = Array.from(new Set(items.map((i) => i.salesperson_code).filter(Boolean))).map((v) => ({ salesperson_code: v }));
  const quotations = Array.from(new Set(items.map((i) => i.quotation_no).filter(Boolean))).map((v) => ({ quotation_no: v }));
  const creditApprovals = Array.from(new Set(items.map((i) => i.credit_approval_no).filter(Boolean))).map((v) => ({ credit_approval_no: v }));

  return (
    <div className="relative min-h-0">
      <SalesBookingForm
        {...formMethods}
        activeBranches={activeBranches}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        handleGoBack={handleGoBack}
        quotations={quotations}
        creditApprovals={creditApprovals}
        salespersonLookupData={salespersonLookupData}
      />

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
