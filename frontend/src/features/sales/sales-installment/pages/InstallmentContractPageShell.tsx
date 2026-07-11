import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import Swal from 'sweetalert2';
import { TbFileText } from 'react-icons/tb';
import { useSalesInstallmentContract } from '@/regionAPI/sl/sl_sales_installment/hooks/useSalesInstallmentContract';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useCtmCustomers } from '@/regionAPI/ctm/ctm_customers';
import type { CtmCustomerRecord } from '@/regionAPI/ctm/ctm_customers';
import { useCtmAddressType } from '@/regionAPI/ctm/ctm_address_type';
import { usePrFreebie } from '@/regionAPI/pr/pr_freebie';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { useInstallmentContractForm } from '@/regionAPI/sl/sl_sales_installment/hooks/useInstallmentContractForm';

import { StepFormLayout, Button } from '@/components';
import SalesStickyFormHeader from '@/features/sales/components/SalesStickyFormHeader';
import { InquiryButton } from '@/components/forms';
import { ModalFrame } from '@/components/ui/Modal';
import CustomerProfilePage from '@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage';

import { InstallmentContractForm } from '../components/SalesInstallmentContract/InstallmentContractForm';
import { InstallmentLookupModals } from '../components/SalesInstallmentContract/InstallmentLookupModals';

export type InstallmentContractPageMode = 'contract' | 'hire-purchase';

const MODE_CONFIG: Record<
  InstallmentContractPageMode,
  { title: string; saveLabel: string; docLabel: string; saveTriggerId: string }
> = {
  contract: {
    title: 'ทำสัญญาเช่าซื้อ',
    saveLabel: 'บันทึกสัญญา',
    docLabel: 'เลขที่เอกสาร',
    saveTriggerId: 'btn-installment-contract-save',
  },
  'hire-purchase': {
    title: 'บันทึกการขายผ่อน/เช่าซื้อ',
    saveLabel: 'บันทึกการขายผ่อน/เช่าซื้อ',
    docLabel: 'เลขที่สัญญา',
    saveTriggerId: 'btn-hire-purchase-save',
  },
};

type CodeNameRow = { code: string; name: string };

type CustomerLookupRow = {
  customerCode: string;
  customerName: string;
  prefix: string;
  firstName: string;
  lastName: string;
  phone: string;
};

type InstallmentContractPageShellProps = {
  mode?: InstallmentContractPageMode;
};

export function InstallmentContractPageShell({
  mode = 'contract',
}: InstallmentContractPageShellProps) {
  const config = MODE_CONFIG[mode];
  const navigate = useNavigate();
  const { items, addItem, updateItem, deleteItem, completeItem } = useSalesInstallmentContract();
  const { items: branches } = useSetupBranch();
  const activeBranches = branches.filter((b) => b.is_active);
  const { data: customers } = useCtmCustomers();
  const { data: addressTypes } = useCtmAddressType();
  const { data: freebieCatalog } = usePrFreebie();

  const [, setActiveTab] = useState('customer');
  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false);

  const formMethods = useInstallmentContractForm(
    items,
    addItem,
    updateItem,
    deleteItem,
    completeItem,
    (title, text, icon) => Swal.fire({ title, text, icon }),
    Swal.fire,
    (viewMode) => {
      if (viewMode === 'dashboard') navigate('/sales/installment/dashboard');
    },
    setActiveTab,
    addressTypes,
    freebieCatalog,
  );

  const customerLookupDataFromItems: CustomerLookupRow[] = Array.from(
    new Map(
      items
        .filter((i) => i.customer_id)
        .map((i) => [
          i.customer_id,
          {
            customerCode: i.customer_id,
            customerName: `${i.prefix || ''}${i.first_name || ''} ${i.last_name || ''}`.trim(),
            prefix: i.prefix || '',
            firstName: i.first_name || '',
            lastName: i.last_name || '',
            phone: i.phone || '',
          },
        ]),
    ).values(),
  );
  const customerList: CtmCustomerRecord[] = customers;
  const customerLookupDataFromApi: CustomerLookupRow[] = customerList.map((c) => ({
    customerCode: c.customer_code,
    customerName: `${c.name_prefix || ''}${c.first_name || ''} ${c.last_name || ''}`.trim(),
    prefix: c.name_prefix || '',
    firstName: c.first_name || '',
    lastName: c.last_name || '',
    phone: '',
  }));
  const customerLookupData: CustomerLookupRow[] =
    customerLookupDataFromItems.length > 0
      ? customerLookupDataFromItems
      : customerLookupDataFromApi;

  const bookingLookupData = Array.from(new Set(items.map((i) => i.booking_no).filter(Boolean))).map(
    (v) => ({ booking_no: v }),
  );
  const quotationLookupData = Array.from(
    new Set(items.map((i) => i.quotation_no).filter(Boolean)),
  ).map((v) => ({ quotation_no: v }));
  const creditLookupData = Array.from(
    new Set(items.map((i) => i.credit_approval_no).filter(Boolean)),
  ).map((v) => ({ credit_approval_no: v }));
  const salespersonLookupData = Array.from(
    new Set(items.map((i) => i.salesperson_code).filter(Boolean)),
  ).map((v) => ({ salesperson_code: v }));
  const financeStaffLookupData = Array.from(
    new Set(items.map((i) => i.finance_staff_code).filter(Boolean)),
  ).map((v) => ({ finance_staff_code: v }));

  const makeCodeNameLookup = (codeKey: string, nameKey: string): CodeNameRow[] =>
    Array.from(
      new Map(
        items
          .filter((i) => Boolean((i as unknown as Record<string, unknown>)[codeKey]))
          .map((i) => {
            const row = i as unknown as Record<string, unknown>;
            const code = String(row[codeKey] ?? '');
            return [code, { code, name: String(row[nameKey] ?? '') }] as const;
          }),
      ).values(),
    );

  const collectionZoneLookupData = makeCodeNameLookup('collection_zone_code', 'collection_zone_name');
  const collectorLookupData = makeCodeNameLookup('collector_code', 'collector_name');
  const inspectorLookupData = makeCodeNameLookup('inspector_code', 'inspector_name');
  const salespersonCodeNameLookupData = makeCodeNameLookup('salesperson_code', 'salesperson_name');
  const salesActivityLookupData = makeCodeNameLookup('sales_activity_code', 'sales_activity_name');

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: formMethods.isTransactionActive || Boolean(formMethods.editingId),
    onConfirmLeave: () => {
      formMethods.setIsTransactionActive(false);
      navigate('/sales/installment/dashboard');
    },
    backUrl: '/sales/installment/dashboard',
  });

  return (
    <>
      <StepFormLayout
        header={
          <SalesStickyFormHeader
            title={config.title}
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
              triggerId: config.saveTriggerId,
              editingId: formMethods.editingId,
              onCancel: handleGoBack,
              onSubmit: formMethods.handleSubmit,
              formData: formMethods.formData,
            }}
            isNew={!formMethods.editingId}
            saveLabel={config.saveLabel}
            docNo={formMethods.formData.contract_no || '--'}
            docLabel={config.docLabel}
            recorderName={'-'}
            recordDate={formMethods.formData.contract_date || '-'}
            leftActions={null}
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-end">
            <div className="flex items-center gap-3 py-2 shrink-0">
              <InquiryButton
                title="สอบถามสัญญาเช่าซื้อ"
                columns={[
                  { key: 'contract_no', label: 'เลขที่สัญญา', width: '180px' },
                  { key: 'contract_date', label: 'วันทำสัญญา', width: '140px' },
                  { key: 'customer_id', label: 'รหัสลูกค้า' },
                  { key: 'chassis_no', label: 'เลขตัวถัง' },
                ]}
                data={items}
                selectedRowId={formMethods.editingId}
                selectOnRowClick
                onSelect={(_row) => {}}
                customTrigger={(onClick) => (
                  <Button
                    variant="outline"
                    icon={TbFileText}
                    onClick={onClick}
                    className="h-8 text-xs px-3 font-semibold shadow-sm"
                  >
                    สอบถามสัญญาเช่าซื้อ
                  </Button>
                )}
              />
              <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic whitespace-nowrap">
                {formMethods.editingId
                  ? `Edit / ${formMethods.formData.contract_no}`
                  : 'New Record'}
              </span>
            </div>
          </div>

          <div className="p-6">
            <InstallmentContractForm
              {...formMethods}
              activeBranches={activeBranches}
              freebieCatalog={freebieCatalog}
              customerLookupData={customerLookupData}
              collectionZoneLookupData={collectionZoneLookupData}
              collectorLookupData={collectorLookupData}
              inspectorLookupData={inspectorLookupData}
              salespersonCodeNameLookupData={salespersonCodeNameLookupData}
              salesActivityLookupData={salesActivityLookupData}
              onNewCustomerClick={() => setIsNewCustomerModalOpen(true)}
            />
          </div>
        </div>
      </StepFormLayout>

      <InstallmentLookupModals
        modals={formMethods.modals}
        setModal={formMethods.setModal}
        set={formMethods.set}
        formData={formMethods.formData}
        customerLookupData={customerLookupData.map((c) => ({
          customer_id: c.customerCode,
          full_name: c.customerName,
          phone: c.phone,
          prefix: c.prefix,
          first_name: c.firstName,
          last_name: c.lastName,
        }))}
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

      {isNewCustomerModalOpen &&
        createPortal(
          <ModalFrame
            title="บันทึกโปรไฟล์ลูกค้าใหม่"
            subtitle="กรอกข้อมูลลูกค้าใหม่ เมื่อบันทึกเสร็จแล้ว กดปิดเพื่อกลับมายังหน้าขาย"
            maxWidth="full"
            onClose={() => setIsNewCustomerModalOpen(false)}
          >
            <CustomerProfilePage isModal={true} />
          </ModalFrame>,
          document.body,
        )}
    </>
  );
}
