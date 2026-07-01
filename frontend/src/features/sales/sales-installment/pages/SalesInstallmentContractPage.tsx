import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { Alert } from '@/utils/sweetalert';
import { TbFileText, TbX, TbPlus } from 'react-icons/tb';
import { useSalesInstallmentContract } from '@/regionAPI/sl/pageHooks/sales-installment/hooks/useSalesInstallmentContract';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';

import { StepFormLayout, Button } from '@/components';
import SalesStickyFormHeader from '@/features/sales/components/SalesStickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';

import { useInstallmentContractForm } from '@/regionAPI/sl/pageHooks/sales-installment/hooks/useInstallmentContractForm';
import { InstallmentContractForm } from '../components/SalesInstallmentContract/InstallmentContractForm';
import { InstallmentLookupModals } from '../components/SalesInstallmentContract/InstallmentLookupModals';
import { useCtmAddressType } from '@/regionAPI/ctm/ctm_address_type';
import { usePrFreebie } from '@/regionAPI/pr/pr_freebie';

// eslint-disable-next-line react-refresh/only-export-components
export const PRODUCT_TYPE_OPTIONS = [
  { code: 'รถจักรยานยนต์', name: 'รถจักรยานยนต์' },
  { code: 'รถยนต์', name: 'รถยนต์' },
  { code: 'รถไฟฟ้า', name: 'รถไฟฟ้า' },
  { code: 'สกูตเตอร์', name: 'สกูตเตอร์' },
];

// eslint-disable-next-line react-refresh/only-export-components
export const VEHICLE_STATUS_OPTIONS = [
  { code: 'พร้อมจำหน่าย', name: 'พร้อมจำหน่าย' },
  { code: 'รอนำเข้า', name: 'รอนำเข้า' },
  { code: 'จองแล้ว', name: 'จองแล้ว' },
  { code: 'ส่งมอบแล้ว', name: 'ส่งมอบแล้ว' },
];

// eslint-disable-next-line react-refresh/only-export-components
export const PREFIX_OPTIONS = [
  { code: 'นาย', name: 'นาย' },
  { code: 'นาง', name: 'นาง' },
  { code: 'นางสาว', name: 'นางสาว' },
];

// eslint-disable-next-line react-refresh/only-export-components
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
  const navigate = useNavigate();
  const { items, addItem, updateItem, deleteItem, completeItem } = useSalesInstallmentContract();
  const { items: branches } = useSetupBranch();
  const activeBranches = branches.filter((b) => b.is_active);
  const { data: addressTypes } = useCtmAddressType();
  const { data: freebieCatalog } = usePrFreebie();

  const [activeTab, setActiveTab] = useState('customer');

  const formMethods = useInstallmentContractForm(
    items, addItem, updateItem, deleteItem, completeItem, 
    (title, text, icon) => Swal.fire({ title, text, icon }),
    Swal.fire,
    (mode) => { if (mode === 'dashboard') navigate('/sales/installment/dashboard'); },
    setActiveTab,
    addressTypes,
    freebieCatalog,
  );

  const customerLookupData = Array.from(new Map(items.filter((i) => i.customer_id).map((i) => [i.customer_id, { customer_id: i.customer_id, full_name: `${i.prefix}${i.first_name} ${i.last_name}`, phone: i.phone }])).values());
  const bookingLookupData = Array.from(new Set(items.map((i) => i.booking_no).filter(Boolean))).map((v) => ({ booking_no: v }));
  const quotationLookupData = Array.from(new Set(items.map((i) => i.quotation_no).filter(Boolean))).map((v) => ({ quotation_no: v }));
  const creditLookupData = Array.from(new Set(items.map((i) => i.credit_approval_no).filter(Boolean))).map((v) => ({ credit_approval_no: v }));
  const salespersonLookupData = Array.from(new Set(items.map((i) => i.salesperson_code).filter(Boolean))).map((v) => ({ salesperson_code: v }));
  const financeStaffLookupData = Array.from(new Set(items.map((i) => i.finance_staff_code).filter(Boolean))).map((v) => ({ finance_staff_code: v }));

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: formMethods.isTransactionActive || Boolean(formMethods.editingId),
    onConfirmLeave: () => {
      formMethods.setIsTransactionActive(false);
      navigate('/sales/installment/dashboard');
    },
    backUrl: '/sales/installment/dashboard'
  });

  const stepItems = [
    { id: 'customer', title: 'ข้อมูลผู้เช่าซื้อ' },
    { id: 'accessories', title: 'ของแถมและอุปกรณ์' },
    { id: 'conditions', title: 'เงื่อนไขการเช่าซื้อ' },
    { id: 'vehicle', title: 'ข้อมูลรถ' },
    { id: 'guarantees', title: 'ผู้ค้ำ/หลักทรัพย์' },
    { id: 'finance', title: 'ข้อมูลไฟแนนซ์' },
    { id: 'documents', title: 'เอกสาร' },
  ].map(t => ({
    id: t.id,
    title: t.title,
    subtitle: '',
    isActive: activeTab === t.id,
    onClick: () => setActiveTab(t.id as any)
  }));

  return (
    <div className="relative min-h-0">
      <StepFormLayout
        header={
          <SalesStickyFormHeader
            title="ทำสัญญาเช่าซื้อ"
            icon={TbFileText}
            onBack={handleGoBack}
            onInquiry={() => navigate('/sales/installment/dashboard')}
            onCancel={handleGoBack}
            onNew={() => {
              formMethods.resetForm();
              setActiveTab('customer');
            }}
            newLabel="เพิ่มรายการใหม่"
            notifySave={{
              triggerId: 'btn-installment-contract-save',
              editingId: formMethods.editingId,
              onCancel: handleGoBack,
              onSubmit: formMethods.handleSubmit,
              formData: formMethods.formData,
            }}
            isNew={!formMethods.editingId}
            saveLabel="บันทึกสัญญา"
            docNo={formMethods.formData.contract_no || '--'}
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <LineTabs
                tabs={stepItems.map(s => ({
                  id: s.id,
                  label: s.title,
                }))}
                activeTab={activeTab}
                onChange={(id) => setActiveTab(id as any)}
                className="!z-10 !static !border-none !px-0 !pt-0"
              />
            </div>
          </div>
          <div className="p-6">
            <InstallmentContractForm
              {...formMethods}
              activeBranches={activeBranches}
              freebieCatalog={freebieCatalog}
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
};

export default SalesInstallmentContractPage;
