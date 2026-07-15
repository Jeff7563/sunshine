import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createPortal } from 'react-dom';
import Swal from 'sweetalert2';
import { TbFileText, TbPrinter, TbTool, TbFileInvoice } from 'react-icons/tb';
import { useSalesInstallmentContract } from '@/regionAPI/sl/sl_sales_installment/hooks/useSalesInstallmentContract';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useCtmCustomers } from '@/regionAPI/ctm/ctm_customers';
import type { CtmCustomerRecord } from '@/regionAPI/ctm/ctm_customers';
import { useCtmPrefix, type CtmPrefixRecord } from '@/regionAPI/ctm';
import { useCtmAddressType } from '@/regionAPI/ctm/ctm_address_type';
import { usePrFreebie } from '@/regionAPI/pr/pr_freebie';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import type { ToolCatalogItem } from '@/regionAPI/hooks';
import { useInstallmentContractForm } from '@/regionAPI/sl/sl_sales_installment/hooks/useInstallmentContractForm';

import { StepFormLayout, Button, CustomizableToolsDropdown } from '@/components';
import SalesStickyFormHeader from '@/features/sales/components/SalesStickyFormHeader';
import { SALES_TOOLS_CATALOG } from '@/features/sales/components/salesToolsCatalog';
import { Alert } from '@/utils/alerts/sweetalert';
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
    title: 'บันทึกการขายเช่าซื้อ',
    saveLabel: 'บันทึกการขายเช่าซื้อ',
    docLabel: 'เลขที่เอกสาร',
    saveTriggerId: 'btn-installment-contract-save',
  },
  'hire-purchase': {
    title: 'บันทึกขายผ่อนเช่าซื้อ',
    saveLabel: 'บันทึกขายผ่อนเช่าซื้อ',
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
  const [searchParams] = useSearchParams();
  const { items, addItem, updateItem, deleteItem, completeItem } = useSalesInstallmentContract();
  const { items: branches } = useSetupBranch();
  const activeBranches = branches.filter((b) => b.is_active);
  const { data: customers } = useCtmCustomers();
  const { data: prefixes } = useCtmPrefix();
  const { data: addressTypes } = useCtmAddressType();
  const { data: freebieCatalog } = usePrFreebie();

  const resolvePrefixName = (raw: string) => {
    const value = String(raw ?? '').trim();
    if (!value) return '';
    const found = (prefixes ?? []).find(
      (p: CtmPrefixRecord) =>
        p.code === value || p.name === value || String(p.id) === value,
    );
    return found?.name ?? value;
  };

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

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      formMethods.loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const customerLookupDataFromItems: CustomerLookupRow[] = Array.from(
    new Map(
      items
        .filter((i) => i.customer_id)
        .map((i) => [
          i.customer_id,
          {
            customerCode: i.customer_id,
            customerName: [resolvePrefixName(i.prefix || ''), i.first_name || '', i.last_name || '']
              .filter(Boolean)
              .join(' ')
              .trim(),
            prefix: i.prefix || '',
            firstName: i.first_name || '',
            lastName: i.last_name || '',
            phone: i.phone || '',
          },
        ]),
    ).values(),
  );
  const customerLookupDataFromApi = customers.map((c: CtmCustomerRecord) => ({
    customerCode: c.customerCode,
    customerName: [
      resolvePrefixName(c.namePrefix || ''),
      c.firstName || '',
      c.lastName || '',
    ]
      .filter(Boolean)
      .join(' ')
      .trim(),
    prefix: c.namePrefix || '',
    firstName: c.firstName || '',
    lastName: c.lastName || '',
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

  const toolsCatalog = useMemo<ToolCatalogItem[]>(
    () => [
      {
        id: 'print-installment-contract',
        label: 'พิมพ์สัญญาเช่าซื้อ',
        icon: TbPrinter,
        onClick: () =>
          Alert.info('กำลังพิมพ์สัญญาเช่าซื้อ...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'),
      },
      {
        id: 'installment-table',
        label: 'ตารางค่างวด',
        icon: TbFileInvoice,
        onClick: () => Alert.info('ตารางค่างวด', 'ฟีเจอร์ตารางค่างวดกำลังพัฒนา'),
      },
      {
        id: 'print-form',
        label: 'พิมพ์ Form',
        icon: TbPrinter,
        onClick: () =>
          Alert.info('กำลังพิมพ์ Form...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'),
      },
      {
        id: 'print-card',
        label: 'พิมพ์การ์ด',
        icon: TbPrinter,
        onClick: () =>
          Alert.info('กำลังพิมพ์การ์ด...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'),
      },
      {
        id: 'external-work',
        label: 'งานนอก (External)',
        icon: TbTool,
        onClick: () => Alert.info('งานนอก', 'ฟีเจอร์งานนอกกำลังพัฒนา'),
      },
    ],
    [],
  );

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
              onDraft: formMethods.saveDraft,
              formData: formMethods.formData,
            }}
            isNew={!formMethods.editingId}
            saveLabel={config.saveLabel}
            docNo={formMethods.formData.contract_no || '--'}
            docLabel={config.docLabel}
            recorderName={'-'}
            recordDate={formMethods.formData.contract_date || '-'}
            leftActions={
              <CustomizableToolsDropdown
                catalog={toolsCatalog}
                fullCatalog={SALES_TOOLS_CATALOG}
                scope={`sales-installment-${mode}`}
              />
            }
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="px-4 sm:px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-end">
            <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 py-2 min-w-0">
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

          <div className="p-4 sm:p-6">
            <InstallmentContractForm
              {...formMethods}
              activeBranches={activeBranches}
              freebieCatalog={freebieCatalog}
              customerLookupData={customerLookupData}
              bookingLookupData={bookingLookupData}
              creditLookupData={creditLookupData}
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
        guarantors={formMethods.guarantors}
        selectedG={formMethods.selectedG}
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
