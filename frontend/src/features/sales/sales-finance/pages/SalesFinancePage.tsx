import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { TbReportMoney } from "react-icons/tb";
import Swal from "sweetalert2";
import { StepFormLayout, Button } from "@/components";
import { SalesStickyFormHeader } from "@/features/sales/components";
import ScrollToTop from "@/components/layout/ScrollToTop";
import { InquiryButton } from "@/components/forms";
import { ModalFrame } from "@/components/ui/Modal";
import CustomerProfilePage from "@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage";
import { useSalesFinanceForm } from "@/regionAPI/sl/sl_sales_finance/hooks/useSalesFinanceForm";
import { useSetupBranch } from "@/regionAPI/og/og_branch/useSetupBranch";
import { useCtmCustomers } from "@/regionAPI/ctm/ctm_customers";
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

  const customerLookupData = customers.map((c) => ({
    customerCode: c.customer_code,
    customerName:
      `${c.name_prefix || ""}${c.first_name || ""} ${c.last_name || ""}`.trim(),
    prefix: c.name_prefix || "",
    firstName: c.first_name || "",
    lastName: c.last_name || "",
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

  return (
    <>
      <ScrollToTop />
      <StepFormLayout
        header={
          <SalesStickyFormHeader
            title="บันทึกจัดไฟแนนซ์"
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
            saveLabel="บันทึกจัดไฟแนนซ์"
            docNo={formData.saleDocumentNo || "--"}
            docLabel="เลขที่เอกสาร"
            recorderName={"-"}
            recordDate={formData.contractDate || "-"}
            leftActions={null}
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-end">
            <div className="flex items-center gap-3 py-2 shrink-0">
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

          <div className="p-6">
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
