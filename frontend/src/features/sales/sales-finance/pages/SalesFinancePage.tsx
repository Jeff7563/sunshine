import React, { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { TbReportMoney, TbPrinter, TbTool, TbFileInvoice } from "react-icons/tb";
import Swal from "sweetalert2";
import { StepFormLayout, Button, CustomizableToolsDropdown } from "@/components";
import { SalesStickyFormHeader } from "@/features/sales/components";
import { SALES_TOOLS_CATALOG } from "@/features/sales/components/salesToolsCatalog";
import type { ToolCatalogItem } from "@/regionAPI/hooks";
import { Alert } from "@/utils/alerts/sweetalert";
import ScrollToTop from "@/components/layout/ScrollToTop";
import { InquiryButton } from "@/components/forms";
import { ModalFrame } from "@/components/ui/Modal";
import CustomerProfilePage from "@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage";
import { useSalesFinanceForm } from '@/regionAPI/sl/sl_sales_finance/hooks/useSalesFinanceForm';
import { useSetupBranch } from "@/regionAPI/og/og_branch/useSetupBranch";
import { useCtmCustomers } from "@/regionAPI/ctm/ctm_customers";
import type { CtmCustomerRecord } from "@/regionAPI/ctm/ctm_customers";
import { SalesFinanceForm } from "../components/SalesFinance/SalesFinanceForm";
import { FinanceLookupModals } from "../components/SalesFinance/FinanceLookupModals";

export const SalesFinancePage = () => {
  const navigate = useNavigate();
  const {
    formData,
    setField,
    items,
    setItems,
    setViewMode,
    editingId,
    setEditingId,
    newAcc,
    setNewAcc,
    modalStates,
    setModalOpen,
    handleNew,
    isTransactionActive,
    setIsTransactionActive,
  } = useSalesFinanceForm();

  const { items: branches } = useSetupBranch();
  const { data: customers } = useCtmCustomers();
  const activeBranches = branches.filter((b) => b.is_active);
  const hasCustomer = !!(formData.customerId || (formData as any).customer_id);

  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] =
    React.useState(false);

  useEffect(() => {
    setViewMode("finance_form");
  }, [setViewMode]);

  const branchLookupData: any[] = [];
  const bookingLookupData: any[] = [];
  const quotationLookupData: any[] = [];
  const prefixLookupData: any[] = [];
  const chassisLookupData: any[] = [];
  const licensePlateLookupData: any[] = [];
  const paymentMethodLookupData: any[] = [];
  const salespersonLookupData: any[] = [];
  const salesActivityLookupData: any[] = [];
  const referrerLookupData: any[] = [];

  const customerLookupData = customers.map((c: CtmCustomerRecord) => ({
    customerCode: c.customerCode,
    customerName:
      `${c.namePrefix || ""}${c.firstName || ""} ${c.lastName || ""}`.trim(),
    prefix: c.namePrefix || "",
    firstName: c.firstName || "",
    lastName: c.lastName || "",
  }));

  const addAccessory = () => {
    if (!newAcc.code || !newAcc.name) return;
    setField("accessories", [
      ...(formData.accessories || []),
      { ...newAcc, id: Date.now() },
    ]);
    setNewAcc({
      code: "",
      name: "",
      is_gift: "N",
      quantity: 1,
      unit_price: 0,
      discount: 0,
      source: "internal",
    });
  };

  const removeAccessory = (id: number) => {
    setField(
      "accessories",
      formData.accessories?.filter((a: any) => a.id !== id),
    );
  };

  const handleSubmit = () => {
    if (editingId) {
      setItems(
        items.map((i) =>
          i.id === editingId ? ({ ...formData, id: editingId } as any) : i,
        ),
      );
    } else {
      setItems([
        {
          ...formData,
          id: Date.now(),
          document_no:
            "FN6705-" +
            Math.floor(Math.random() * 10000)
              .toString()
              .padStart(4, "0"),
        } as any,
        ...items,
      ]);
    }
    navigate("/sales/order/dashboard");
  };

  const handleGoBack = () => {
    if (isTransactionActive || editingId) {
      Swal.fire({
        title: "ยืนยันการออก?",
        text: "ข้อมูลที่คุณกรอกอาจไม่ถูกบันทึก",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "ตกลง",
        cancelButtonText: "ยกเลิก",
      }).then((result) => {
        if (result.isConfirmed) {
          setIsTransactionActive(false);
          setEditingId(null);
          navigate("/sales/order/dashboard");
        }
      });
    } else {
      navigate("/sales/order/dashboard");
    }
  };

  const toolsCatalog = useMemo<ToolCatalogItem[]>(
    () => [
      {
        id: "print-sales-finance",
        label: "พิมพ์ใบจัดไฟแนนซ์",
        icon: TbPrinter,
        onClick: () =>
          Alert.info("กำลังพิมพ์ใบจัดไฟแนนซ์...", "ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด"),
      },
      {
        id: "installment-table",
        label: "ตารางค่างวด",
        icon: TbFileInvoice,
        onClick: () => Alert.info("ตารางค่างวด", "ฟีเจอร์ตารางค่างวดกำลังพัฒนา"),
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
    ],
    [],
  );

  return (
    <>
      <ScrollToTop />
      <StepFormLayout
        header={
          <SalesStickyFormHeader
            title="บันทึกการขายส่งไฟแนนซ์"
            icon={TbReportMoney}
            onBack={handleGoBack}
            onInquiry={() => navigate("/sales/order/dashboard")}
            onCancel={handleGoBack}
            onNew={handleNew}
            newLabel="เพิ่มรายการใหม่"
            notifySave={{
              triggerId: "btn-sales-finance-save",
              editingId,
              onCancel: handleGoBack,
              onSubmit: handleSubmit,
              formData,
            }}
            isNew={!editingId}
            saveLabel="บันทึกการขายส่งไฟแนนซ์"
            docNo={formData.saleDocumentNo || "--"}
            docLabel="เลขที่เอกสาร"
            recorderName={"-"}
            recordDate={formData.contractDate || "-"}
            leftActions={
              <CustomizableToolsDropdown
                catalog={toolsCatalog}
                fullCatalog={SALES_TOOLS_CATALOG}
                scope="sales-finance"
              />
            }
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="px-4 sm:px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-end">
            <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 py-2 min-w-0">
              <InquiryButton
                title="สอบถามจัดไฟแนนซ์"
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
                  { key: "chassisNo", label: "เลขตัวถัง" },
                ]}
                data={items}
                selectedRowId={editingId}
                selectOnRowClick
                onSelect={(_row) => {}}
                customTrigger={(onClick) => (
                  <Button
                    variant="outline"
                    icon={TbReportMoney}
                    onClick={onClick}
                    className="h-8 text-xs px-3 font-semibold shadow-sm"
                  >
                    สอบถามจัดไฟแนนซ์
                  </Button>
                )}
              />
              <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic whitespace-nowrap">
                {editingId
                  ? `Edit / ${formData.saleDocumentNo}`
                  : "New Record"}
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            <SalesFinanceForm
              formData={formData}
              setField={setField}
              setModalOpen={setModalOpen}
              newAcc={newAcc}
              setNewAcc={setNewAcc}
              addAccessory={addAccessory}
              removeAccessory={removeAccessory}
              activeBranches={activeBranches}
              hasCustomer={hasCustomer}
              navigate={navigate}
              customerLookupData={customerLookupData}
              onNewCustomerClick={() => setIsNewCustomerModalOpen(true)}
            />
          </div>
        </div>
      </StepFormLayout>

      <FinanceLookupModals
        formData={formData}
        modalStates={modalStates}
        setModalOpen={setModalOpen}
        setField={setField}
        branchLookupData={branchLookupData}
        bookingLookupData={bookingLookupData}
        quotationLookupData={quotationLookupData}
        customerLookupData={customerLookupData}
        prefixLookupData={prefixLookupData}
        chassisLookupData={chassisLookupData}
        licensePlateLookupData={licensePlateLookupData}
        paymentMethodLookupData={paymentMethodLookupData}
        salespersonLookupData={salespersonLookupData}
        salesActivityLookupData={salesActivityLookupData}
        referrerLookupData={referrerLookupData}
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
};

export default SalesFinancePage;
