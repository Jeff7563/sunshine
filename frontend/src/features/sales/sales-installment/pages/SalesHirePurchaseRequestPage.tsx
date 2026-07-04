import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { TbFileText } from 'react-icons/tb';
import { useSalesInstallmentContract } from '@/regionAPI/sl/sl_sales_installment/hooks/useSalesInstallmentContract';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';

import { StepFormLayout } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';

import { useInstallmentContractForm, emptyAccessory } from '@/regionAPI/sl/sl_sales_installment/hooks/useInstallmentContractForm';
import { InstallmentContractForm } from '../components/SalesInstallmentContract/InstallmentContractForm';
import { InstallmentLookupModals } from '../components/SalesInstallmentContract/InstallmentLookupModals';

const PAGE_TITLE = 'บันทึกการขายผ่อน/เช่าซื้อ';

const TAB_ITEMS = [
  { id: 'customer', title: 'รายละเอียดผู้เช่าซื้อ/รถ' },
  { id: 'accessories', title: 'อุปกรณ์ + ของแถม' },
  { id: 'conditions', title: 'เงื่อนไขการขายผ่อน' },
  { id: 'vehicle', title: 'รายละเอียดสัญญา' },
  { id: 'guarantees', title: 'การค้ำประกัน' },
  { id: 'finance', title: 'สรุปรายการเก็บเงิน' },
  { id: 'documents', title: 'เอกสารทำสัญญา' },
] as const;

export default function SalesHirePurchaseRequestPage() {
  const navigate = useNavigate();
  const { items, addItem, updateItem, deleteItem, completeItem } = useSalesInstallmentContract();
  const { items: branches } = useSetupBranch();
  const activeBranches = branches.filter((b) => b.is_active);

  const [activeTab, setActiveTab] = useState<string>('customer');

  const formMethods = useInstallmentContractForm(
    items,
    addItem,
    updateItem,
    deleteItem,
    completeItem,
    (title, text, icon) => Swal.fire({ title, text, icon }),
    Swal.fire,
    (mode) => {
      if (mode === 'dashboard') navigate('/sales/installment/dashboard');
    },
    setActiveTab,
  );

  const customerLookupData = Array.from(
    new Map(
      items
        .filter((i) => i.customer_id)
        .map((i) => [
          i.customer_id,
          {
            customer_id: i.customer_id,
            full_name: `${i.prefix}${i.first_name} ${i.last_name}`,
            phone: i.phone,
          },
        ]),
    ).values(),
  );
  const bookingLookupData = Array.from(new Set(items.map((i) => i.booking_no).filter(Boolean))).map(
    (v) => ({ booking_no: v }),
  );
  const quotationLookupData = Array.from(new Set(items.map((i) => i.quotation_no).filter(Boolean))).map(
    (v) => ({ quotation_no: v }),
  );
  const creditLookupData = Array.from(new Set(items.map((i) => i.credit_approval_no).filter(Boolean))).map(
    (v) => ({ credit_approval_no: v }),
  );
  const salespersonLookupData = Array.from(new Set(items.map((i) => i.salesperson_code).filter(Boolean))).map(
    (v) => ({ salesperson_code: v }),
  );
  const financeStaffLookupData = Array.from(new Set(items.map((i) => i.finance_staff_code).filter(Boolean))).map(
    (v) => ({ finance_staff_code: v }),
  );

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: formMethods.isTransactionActive || Boolean(formMethods.editingId),
    onConfirmLeave: () => {
      formMethods.setIsTransactionActive(false);
      navigate('/sales/installment/dashboard');
    },
    backUrl: '/sales/installment/dashboard',
  });

  return (
    <div className="relative min-h-0">
      <StepFormLayout
        header={
          <SalesStickyFormHeader
            title={PAGE_TITLE}
            icon={TbFileText}
            onBack={handleGoBack}
            onInquiry={() => navigate('/sales/installment/dashboard')}
            onCancel={handleGoBack}
            onNew={() => {
              formMethods.resetForm();
              setActiveTab('customer');
            }}
            newLabel="เพิ่มรายการใหม่"
            onSave={formMethods.handleSubmit}
            isNew={!formMethods.editingId}
            saveLabel={PAGE_TITLE}
            docNo={formMethods.formData.contract_no || '--'}
            docLabel="เลขที่สัญญา"
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="px-4 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <LineTabs
                tabs={TAB_ITEMS.map((t) => ({
                  id: t.id,
                  label: t.title,
                }))}
                activeTab={activeTab}
                onChange={(id) => setActiveTab(id)}
                className="!z-10 !static !border-none !px-0 !pt-0"
              />
            </div>
          </div>
          <div className="p-4">
            <InstallmentContractForm
              {...formMethods}
              activeBranches={activeBranches}
              emptyAccessory={emptyAccessory}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              setViewMode={() => navigate('/sales/installment/dashboard')}
            />
          </div>
        </div>
      </StepFormLayout>

      <InstallmentLookupModals
        modals={formMethods.modals}
        setModal={formMethods.setModal}
        set={formMethods.set}
        formData={formMethods.formData}
        customerLookupData={customerLookupData}
        bookingLookupData={bookingLookupData}
        quotationLookupData={quotationLookupData}
        creditLookupData={creditLookupData}
        salespersonLookupData={salespersonLookupData}
        financeStaffLookupData={financeStaffLookupData}
        activeBranches={activeBranches}
        addAccessoryFromCatalog={formMethods.addAccessoryFromCatalog}
        applyFreebieSet={formMethods.applyFreebieSet}
        accessoryModalContext={formMethods.accessoryModalContext}
      />
    </div>
  );
}
