import { useMemo } from "react";
import { useSalesAgent } from "@/regionAPI/sl/sl_sales_agent/hooks/useSalesAgent";
import { SalesAgentForm } from "../components/SalesAgent/SalesAgentForm";
import { useNavigate } from "react-router-dom";
import { StepFormLayout, CustomizableToolsDropdown } from "@/components";
import { SalesStickyFormHeader } from "@/features/sales/components";
import { SALES_TOOLS_CATALOG } from "@/features/sales/components/salesToolsCatalog";
import { TbReceipt2, TbPrinter, TbTool, TbFileInvoice } from "react-icons/tb";
import { useLeaveConfirmation } from "@/regionAPI/hooks/useLeaveConfirmation";
import type { ToolCatalogItem } from "@/regionAPI/hooks";
import { Alert } from "@/utils/alerts/sweetalert";

const SalesAgentPage = () => {
  const navigate = useNavigate();
  const {
    formData,
    setField,
    handleSave,
    activeBranches,
    branchLookupData,
    customerLookupData,
    prefixLookupData,
    paymentMethodLookupData,
    salespersonLookupData,
    salesActivityLookupData,
    referrerLookupData,
    modalState,
    setModalOpen,
    isTransactionActive,
    setIsTransactionActive,
    openNew,
  } = useSalesAgent();

  const lookups = {
    branchLookupData,
    customerLookupData,
    prefixLookupData,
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
          notifySave={{
            triggerId: "btn-sales-agent-save",
            editingId: formData.saleDocumentNo ? 1 : null,
            onCancel: handleGoBack,
            onSubmit: handleSave,
            formData,
          }}
          onInquiry={() => navigate("/sales/order/dashboard")}
          onCancel={handleGoBack}
          onNew={openNew}
          newLabel="เพิ่มรายการใหม่"
          onBack={handleGoBack}
          isNew={!formData.saleDocumentNo}
          saveLabel="บันทึกข้อมูล"
          docNo={formData.saleDocumentNo || "--"}
          docLabel="เลขที่เอกสาร"
          recorderName="-"
          recordDate={formData.contractDate || "-"}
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
          />
        </div>
      </div>
    </StepFormLayout>
  );
};

export default SalesAgentPage;
