import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { Alert } from '@/utils/sweetalert';
import { TbFileText, TbX, TbPlus } from 'react-icons/tb';
import { useSalesInstallmentContract } from '../hooks/useSalesInstallmentContract';
import { useSetupBranch } from '../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { usePagination } from '../../../stock/hooks/usePagination';
import { StepFormLayout, StickyFormHeader } from '@/components';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';

import { useInstallmentContractForm, emptyAccessory } from '../hooks/useInstallmentContractForm';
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
  const navigate = useNavigate();
  const { items, addItem, updateItem, deleteItem, completeItem } = useSalesInstallmentContract();
  const { items: branches } = useSetupBranch();
  const activeBranches = branches.filter((b) => b.is_active);

  const [activeTab, setActiveTab] = useState('customer');

  const formMethods = useInstallmentContractForm(
    items, addItem, updateItem, deleteItem, completeItem, 
    (title, text, icon) => Swal.fire({ title, text, icon }),
    Swal.fire,
    (mode) => { if (mode === 'dashboard') navigate('/sales/installment/dashboard'); }, setActiveTab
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
          <StickyFormHeader
            title="ทำสัญญาเช่าซื้อ"
            icon={TbFileText}
            onBack={handleGoBack}
            onSave={formMethods.handleSubmit}
            onNew={() => {
              if (formMethods.isTransactionActive || formMethods.editingId) {
                import('@/utils/sweetalert').then(({ Alert }) => {
                  Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่?', 'warning').then(r => {
                    if (r.isConfirmed) {
                      formMethods.resetForm();
                      formMethods.setIsTransactionActive(false);
                      setActiveTab('customer');
                    }
                  });
                });
              } else {
                formMethods.resetForm();
                setActiveTab('customer');
                formMethods.setIsTransactionActive(true);
              }
            }}
            isNew={!formMethods.editingId}
            newLabel={(formMethods.isTransactionActive || formMethods.editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
            newIcon={(formMethods.isTransactionActive || formMethods.editingId) ? TbX : TbPlus}
            saveLabel="บันทึกสัญญา"
            docNo={formMethods.formData.contract_no || '--'}
          />
        }
        steps={stepItems}
        tools={null}
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          {(!formMethods.isTransactionActive && !formMethods.editingId) && (
            <div 
              className="absolute inset-0 z-50 bg-white/30 cursor-pointer"
              onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มทำรายการ')}
            />
          )}
          <div className="p-6">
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
        customerLookupData={customerLookupData}
        bookingLookupData={bookingLookupData}
        quotationLookupData={quotationLookupData}
        creditLookupData={creditLookupData}
        salespersonLookupData={salespersonLookupData}
        financeStaffLookupData={financeStaffLookupData}
        activeBranches={activeBranches}
      />
    </div>
  );
};

export default SalesInstallmentContractPage;