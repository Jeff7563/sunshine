import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useSalesInstallmentContract } from '../hooks/useSalesInstallmentContract';
import { useSetupBranch } from '../../../parameters/setup-organization/branch/hooks/useSetupBranch';

import { useInstallmentContractForm, emptyAccessory } from '../hooks/useInstallmentContractForm';
import { InstallmentContractForm } from '../components/SalesInstallmentContract/InstallmentContractForm';
import { InstallmentLookupModals } from '../components/SalesInstallmentContract/InstallmentLookupModals';

import { TbFileText, TbUser, TbGift, TbCar, TbFile, TbFile3D, TbBuildingBank, TbPlus, TbX } from 'react-icons/tb';
import { StickyFormHeader, StepFormLayout } from '@/components';
import { useLeaveConfirmation } from '@/hooks/useLeaveConfirmation';
import { Alert } from '@/utils/sweetalert';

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
    () => navigate('/sales/order/dashboard'), setActiveTab
  );

  const { isTransactionActive, editingId, formData, handleNew, handleSubmit, resetForm } = formMethods;

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      formMethods.setIsTransactionActive(false);
      resetForm();
    },
    backUrl: '/sales/installment/dashboard'
  });

  const customerLookupData = Array.from(new Map(items.filter((i) => i.customer_id).map((i) => [i.customer_id, { customer_id: i.customer_id, full_name: `${i.prefix}${i.first_name} ${i.last_name}`, phone: i.phone }])).values());
  const bookingLookupData = Array.from(new Set(items.map((i) => i.booking_no).filter(Boolean))).map((v) => ({ booking_no: v }));
  const quotationLookupData = Array.from(new Set(items.map((i) => i.quotation_no).filter(Boolean))).map((v) => ({ quotation_no: v }));
  const creditLookupData = Array.from(new Set(items.map((i) => i.credit_approval_no).filter(Boolean))).map((v) => ({ credit_approval_no: v }));
  const salespersonLookupData = Array.from(new Set(items.map((i) => i.salesperson_code).filter(Boolean))).map((v) => ({ salesperson_code: v }));
  const financeStaffLookupData = Array.from(new Set(items.map((i) => i.finance_staff_code).filter(Boolean))).map((v) => ({ finance_staff_code: v }));

  const tabs = [
    { id: 'customer', icon: TbUser, label: 'รายละเอียดผู้เช่าซื้อ/รถ' },
    { id: 'accessories', icon: TbGift, label: 'อุปกรณ์ & ของแถม' },
    { id: 'conditions', icon: TbCar, label: 'เงื่อนไขการผ่อน' },
    { id: 'vehicle', icon: TbFile, label: 'รายละเอียดสัญญา' },
    { id: 'guarantees', icon: TbFile3D, label: 'การค้ำประกัน' },
    { id: 'finance', icon: TbBuildingBank, label: 'สรุปการเก็บรับเงิน' },
    { id: 'documents', icon: TbFile, label: 'เอกสารทำสัญญา' },
  ];

  const stepItems = tabs.map(t => ({
    id: t.id,
    title: t.label,
    subtitle: '',
    isActive: activeTab === t.id,
    onClick: () => setActiveTab(t.id as any)
  }));

  const CurrentIcon = tabs.find(t => t.id === activeTab)?.icon || TbFileText;

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="บันทึกสัญญาเช่าซื้อ"
          icon={TbFileText}
          onBack={handleGoBack}
          onSave={handleSubmit}
          onNew={handleNew}
          isNew={!editingId}
          newLabel={(isTransactionActive || editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          newIcon={(isTransactionActive || editingId) ? TbX : TbPlus}
          saveLabel="บันทึกสัญญา"
          docNo={formData.contract_no || '--'}
          docLabel="CONTRACT NO."
          recorderName={formData.first_name ? `${formData.prefix}${formData.first_name} ${formData.last_name}` : '-'}
          recordDate={formData.contract_date || '-'}
          leftActions={null}
        />
      }
      steps={stepItems}
      tools={null}
    >
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        {(!isTransactionActive && !editingId) && (
           <div 
              className="absolute inset-0 z-50 bg-white/30 cursor-pointer"
              onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มทำรายการ')}
           />
        )}
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-800">
            <CurrentIcon className="text-primary-500 w-6 h-6" /> 
            <h2 className="text-lg font-bold">{tabs.find(t => t.id === activeTab)?.label}</h2>
          </div>
          <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic">
            {editingId ? `Edit / ${formData.contract_no}` : 'New Record'}
          </span>
        </div>

        <div className="p-6">
          <InstallmentContractForm
            {...formMethods}
            activeBranches={activeBranches}
            emptyAccessory={emptyAccessory}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            setViewMode={() => navigate('/sales/order/dashboard')}
          />
        </div>
      </div>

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
    </StepFormLayout>
  );
};

export default SalesInstallmentContractPage;