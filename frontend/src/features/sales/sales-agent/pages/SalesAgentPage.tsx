import React, { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSalesAgent } from "@/regionAPI/sl/sl_sales_agent/hooks/useSalesAgent";
import { SalesAgentForm } from "../components/SalesAgent/SalesAgentForm";
import {
  StepFormLayout,
  Button,
  CustomizableToolsDropdown,
} from "@/components";
import { SalesStickyFormHeader } from "@/features/sales/components";
import { SALES_TOOLS_CATALOG } from "@/features/sales/components/salesToolsCatalog";
import { TbReceipt2, TbPrinter, TbTool, TbFileInvoice } from "react-icons/tb";
import { useLeaveConfirmation } from "@/regionAPI/hooks/useLeaveConfirmation";
import type { ToolCatalogItem } from "@/regionAPI/hooks";
import { Alert } from "@/utils/alerts/sweetalert";
import { InquiryButton } from "@/components/forms";
import { ModalFrame } from "@/components/ui/Modal";
import CustomerProfilePage from "@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage";

const SalesAgentPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    formData,
    setField,
    handleSave,
    activeBranches,
    items,
    branchLookupData,
    bookingLookupData,
    quotationLookupData,
    customerLookupData,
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

  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] =
    React.useState(false);

  const hasCustomer =
    !!(formData as any).customerId || !!(formData as any).customer_id;

  const lookups = {
    branchLookupData,
    bookingLookupData,
    quotationLookupData,
    paymentMethodLookupData,
    salespersonLookupData,
    salesActivityLookupData,
    referrerLookupData,
  };

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(formData.saleDocumentNo),
    onConfirmLeave: () => {
      setIsTransactionActive(false);
    },
    backUrl: "/sales/order/dashboard",
  });

  const toolsCatalog = useMemo<ToolCatalogItem[]>(
    () => [
      {
        id: "print-sales-agent",
        label: "พิมพ์ใบขายส่งเอเย่นต์",
        icon: TbPrinter,
        onClick: () =>
          Alert.info(
            "กำลังพิมพ์ใบขายส่งเอเย่นต์...",
            "ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด",
          ),
      },
      {
        id: "print-form",
        label: "พิมพ์ Form",
        icon: TbPrinter,
        onClick: () =>
          Alert.info("กำลังพิมพ์ Form...", "ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด"),
      },
      {
        id: "print-card",
        label: "พิมพ์การ์ด",
        icon: TbPrinter,
        onClick: () =>
          Alert.info("กำลังพิมพ์การ์ด...", "ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด"),
      },
      {
        id: "external-work",
        label: "งานนอก (External)",
        icon: TbTool,
        onClick: () => Alert.info("งานนอก", "ฟีเจอร์งานนอกกำลังพัฒนา"),
      },
      {
        id: "installment-table",
        label: "ตารางค่างวด",
        icon: TbFileInvoice,
        onClick: () => Alert.info("ตารางค่างวด", "ฟีเจอร์ตารางค่างวดกำลังพัฒนา"),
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
          onBack={handleGoBack}
          onInquiry={() => navigate("/sales/order/dashboard")}
          onCancel={handleGoBack}
          onNew={openNew}
          newLabel="เพิ่มรายการใหม่"
          notifySave={{
            triggerId: "btn-sales-agent-save",
            editingId: formData.saleDocumentNo ? 1 : null,
            onCancel: handleGoBack,
            onSubmit: handleSave,
            onDraft: saveDraft,
            formData,
          }}
          isNew={!formData.saleDocumentNo}
          saveLabel="บันทึกข้อมูล"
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
        <div className="px-4 sm:px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-end">
          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 py-2 min-w-0">
            <InquiryButton
              title="สอบถามขายส่งเอเย่นต์"
              columns={[
                {
                  key: "saleDocumentNo",
                  label: "เลขที่เอกสาร",
                  width: "180px",
                },
                {
                  key: "contractDate",
                  label: "วันทำสัญญา",
                  width: "140px",
                },
                { key: "customerName", label: "ชื่อลูกค้า" },
                { key: "salespersonId", label: "พนักงานขาย" },
              ]}
              data={items as any[]}
              selectedRowId={null}
              selectOnRowClick
              onSelect={(_row) => {}}
              customTrigger={(onClick) => (
                <Button
                  variant="outline"
                  icon={TbReceipt2}
                  onClick={onClick}
                  className="h-8 text-xs px-3 font-semibold shadow-sm"
                >
                  สอบถามขายส่งเอเย่นต์
                </Button>
              )}
            />
            <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic whitespace-nowrap">
              {formData.saleDocumentNo
                ? `Edit / ${formData.saleDocumentNo}`
                : "New Record"}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          <SalesAgentForm
            formData={formData}
            setField={setField}
            modalStates={modalState}
            setModalOpen={setModalOpen}
            lookups={lookups}
            activeBranches={activeBranches}
            hasCustomer={hasCustomer}
            navigate={navigate}
            customerLookupData={customerLookupData}
            onNewCustomerClick={() => setIsNewCustomerModalOpen(true)}
          />
        </div>
      </div>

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
    </StepFormLayout>
  );
};

export default SalesAgentPage;
