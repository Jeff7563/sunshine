import { useEffect, useMemo } from 'react';
import { useSalesAgent } from '@/regionAPI/sl/sl_sales_agent/hooks/useSalesAgent';
import { SalesAgentForm } from '../components/SalesAgent/SalesAgentForm';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { StepFormLayout, CustomizableToolsDropdown } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { SALES_TOOLS_CATALOG } from '@/features/sales/components/salesToolsCatalog';
import { LineTabs } from '@/components/navigation/LineTabs';
import { TbUser, TbReportMoney, TbFileText, TbReceipt2, TbPrinter, TbTool, TbFileInvoice } from 'react-icons/tb';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import type { ToolCatalogItem } from '@/regionAPI/hooks';
import { Alert } from '@/utils/alerts/sweetalert';

const SalesAgentPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    formData,
    setField,
    activeTab,
    setActiveTab,
    handleSave,
    paymentItems,
    activeBranches,
    importExcelRef,
    handleExcelImportChange,
    // Lookups
    branchLookupData,
    bookingLookupData,
    quotationLookupData,
    customerLookupData,
    prefixLookupData,
    chassisLookupData,
    licensePlateLookupData,
    paymentMethodLookupData,
    salespersonLookupData,
    salesActivityLookupData,
    referrerLookupData,
    modalState,
    setModalOpen,
    isTransactionActive,
    setIsTransactionActive,
    openNew,
    saveDraft,
    loadDraft,
  } = useSalesAgent();

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
      setIsTransactionActive(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lookups = {
    branchLookupData, bookingLookupData, quotationLookupData, customerLookupData,
    prefixLookupData, chassisLookupData, licensePlateLookupData, paymentMethodLookupData,
    salespersonLookupData, salesActivityLookupData, referrerLookupData
  };

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(formData.saleDocumentNo),
    onConfirmLeave: () => {
      setIsTransactionActive(false);
    },
    backUrl: '/sales/order/dashboard'
  });

  const tabs = [
    { id: 'customer', label: 'ผู้ซื้อสินค้า',    icon: TbUser },
    { id: 'payment',  label: 'รายการสินค้า',     icon: TbReportMoney, badge: paymentItems?.length > 0 ? paymentItems.length : undefined },
    { id: 'notes',    label: 'บันทึกเพิ่มเติม', icon: TbFileText },
  ];

  const stepItems = tabs.map(t => ({
    id: t.id,
    title: t.label,
    subtitle: '',
    isActive: activeTab === t.id,
    onClick: () => setActiveTab(t.id as any)
  }));

  const toolsCatalog = useMemo<ToolCatalogItem[]>(
    () => [
      {
        id: 'print-sales-agent',
        label: 'พิมพ์ใบขายส่งเอเย่นต์',
        icon: TbPrinter,
        onClick: () =>
          Alert.info('กำลังพิมพ์ใบขายส่งเอเย่นต์...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'),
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
      {
        id: 'installment-table',
        label: 'ตารางค่างวด',
        icon: TbFileInvoice,
        onClick: () => Alert.info('ตารางค่างวด', 'ฟีเจอร์ตารางค่างวดกำลังพัฒนา'),
      },
    ],
    [],
  );

  return (
    <StepFormLayout
      header={
        <SalesStickyFormHeader
          title="บันทึกการขายส่งเอเย่นต์"
          icon={TbReceipt2}
          notifySave={{
            triggerId: 'btn-sales-agent-save',
            editingId: formData.saleDocumentNo ? 1 : null,
            onCancel: handleGoBack,
            onSubmit: handleSave,
            onDraft: saveDraft,
            formData,
          }}
          onInquiry={() => navigate('/sales/order/dashboard')}
          onCancel={handleGoBack}
          onNew={openNew}
          newLabel="เพิ่มรายการใหม่"
          onBack={handleGoBack}
          isNew={!formData.saleDocumentNo}
          saveLabel="บันทึกข้อมูล"
          docNo={formData.saleDocumentNo || '--'}
          docLabel="เลขที่เอกสาร"
          recorderName="-"
          recordDate={formData.contractDate || '-'}
          leftActions={
            <CustomizableToolsDropdown
              catalog={toolsCatalog}
              fullCatalog={SALES_TOOLS_CATALOG}
              scope="sales-agent"
            />
          }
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
                badge: s.id === 'payment' && paymentItems?.length > 0 ? paymentItems.length : undefined
              }))}
              activeTab={activeTab}
              onChange={(id) => setActiveTab(id as any)}
              className="!z-10 !static !border-none !px-0 !pt-0"
            />
          </div>
          <div className="flex items-center gap-3 pl-4 py-2 shrink-0 border-l border-zinc-100">
            <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic whitespace-nowrap">
              {formData.saleDocumentNo ? `Edit / ${formData.saleDocumentNo}` : 'New Record'}
            </span>
          </div>
        </div>

        <div className="p-6">
          <SalesAgentForm
            formData={formData}
            setField={setField}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            paymentItems={paymentItems}
            importExcelRef={importExcelRef}
            handleExcelImportChange={handleExcelImportChange}
            modalStates={modalState}
            setModalOpen={setModalOpen}
            handleSave={handleSave}
            setIsFormOpen={() => navigate('/sales/order/dashboard')}
            lookups={lookups}
            activeBranches={activeBranches}
          />
        </div>
      </div>
    </StepFormLayout>
  );
};

export default SalesAgentPage;
