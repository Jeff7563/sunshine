import React, { useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import { useSalesOrder, SALES_ORDER_DRAFT_STORAGE_KEY } from "@/regionAPI/sl/sl_sales_order/hooks/useSalesOrder";
import { useSalesOrderForm } from '@/regionAPI/sl/sl_sales_order/hooks/useSalesOrderForm';
import SalesOrderForm from "../components/SalesOrderForm";
import { OrderLookupModals } from "../components/SalesOrder/OrderLookupModals";

import { useSetupBranch } from "@/regionAPI/og/og_branch/useSetupBranch";
import { useCtmCustomers } from "@/regionAPI/ctm/ctm_customers";
import type { CtmCustomerRecord } from "@/regionAPI/ctm/ctm_customers";
import { useLeaveConfirmation } from "@/regionAPI/hooks/useLeaveConfirmation";
import type { ToolCatalogItem } from "@/regionAPI/hooks";
import { StepFormLayout, Button, CustomizableToolsDropdown } from "@/components";
import { SalesStickyFormHeader } from "@/features/sales/components";
import { SALES_TOOLS_CATALOG } from "@/features/sales/components/salesToolsCatalog";
import { Alert } from "@/utils/alerts/sweetalert";
import { TbReceipt2, TbPrinter, TbTool, TbFileInvoice } from "react-icons/tb";
import { InquiryButton } from "@/components/forms";
import { createPortal } from "react-dom";
import { ModalFrame } from "@/components/ui/Modal";
import CustomerProfilePage from "@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage";
import SalesOrderConfirmModal from "../components/SalesOrder/SalesOrderConfirmModal";
import type { SalesOrderConfirmData } from "../components/SalesOrder/SalesOrderConfirmModal";

const SalesOrderPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { formData, setField, resetForm, items, saveDraft, loadDraft } = useSalesOrder(SALES_ORDER_DRAFT_STORAGE_KEY);

  const {
    editingId,
    modals,
    setModal,
    customerDetailOpen,
    setCustomerDetailOpen,
    chassisDetailOpen,
    setChassisDetailOpen,
    cashPaymentOpen,
    setCashPaymentOpen,
    pricingDetailOpen,
    setPricingDetailOpen,
    cashPaymentRowIdx,
    setCashPaymentRowIdx,
    isTransactionActive,
    setIsTransactionActive,
  } = useSalesOrderForm();

  useEffect(() => {
    const draftId = searchParams.get("draftId");
    if (draftId) {
      loadDraft(draftId);
      setIsTransactionActive(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      setIsTransactionActive(false);
      resetAndGoForm();
    },
    backUrl: "/sales/order",
  });
  const emptyAccessory = {
    code: "",
    name: "",
    is_gift: "N" as const,
    quantity: 1,
    unit_price: 0,
    discount: 0,
    source: "internal" as const,
  };

  const [newAcc, setNewAcc] = React.useState({ ...emptyAccessory });
  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] =
    React.useState(false);

  const { items: branches } = useSetupBranch();
  const { data: customers } = useCtmCustomers();
  const activeBranches = branches.filter((b) => b.is_active);

  const fireOnTop = (
    title: string,
    text: string,
    icon: "warning" | "success",
  ) => Swal.fire({ title, text, icon });

  const resetAndGoForm = () => {
    resetForm();
    setNewAcc({ ...emptyAccessory });
    setIsTransactionActive(false);
  };

  const handleNew = () => {
    if (isTransactionActive || editingId) {
      Alert.confirm(
        "ยกเลิกรายการ?",
        "คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด",
        "warning",
      ).then((r) => {
        if (r.isConfirmed) {
          resetAndGoForm();
        }
      });
      return;
    }
    resetAndGoForm();
    setIsTransactionActive(true);
  };

  const accessories = formData.accessories ?? [];
  const paymentItems = formData.paymentItems ?? [];
  const lineTotal = (a: any) =>
    Number(a.unit_price ?? 0) * Number(a.quantity ?? 0) - Number(a.discount ?? 0);
  const giftTotal = accessories
    .filter((a: any) => a.is_gift === "Y")
    .reduce((sum: number, a: any) => sum + lineTotal(a), 0);
  const giftVat = giftTotal * 0.07;
  const nonGiftTotal = accessories
    .filter((a: any) => a.is_gift !== "Y")
    .reduce((sum: number, a: any) => sum + lineTotal(a), 0);
  const totalWithGift = giftTotal + giftVat;
  const paidOnBehalf = accessories
    .filter((a: any) => a.source === "external")
    .reduce((sum: number, a: any) => sum + lineTotal(a), 0);
  const accessoryTotal = accessories.reduce(
    (sum: number, a: any) => sum + lineTotal(a),
    0,
  );

  const buildSalesOrderConfirmData = (): SalesOrderConfirmData => {
    const branchName =
      activeBranches.find((b: any) => b.id === formData.branch_id)?.og_branch_name ?? "-";

    const headerFields = [
      { label: "สาขา", value: branchName },
      { label: "วันที่ทำสัญญา", value: formData.contractDate || "-" },
      {
        label: "พนักงานขาย",
        value: formData.salespersonName || formData.salespersonId || "-",
      },
      { label: "อ้างอิงใบจอง", value: formData.bookingNo || "-" },
      {
        label: "ชื่อ-นามสกุลลูกค้า",
        value: `${formData.firstName || ""} ${formData.lastName || ""}`.trim() || "-",
      },
      { label: "เบอร์โทรศัพท์", value: formData.customerPhone || "-" },
      { label: "เลขตัวถัง", value: formData.chassisNo || "-" },
      { label: "ประเภทการขาย", value: formData.paymentMethod || "-" },
    ];

    const tables = [];
    if (formData.accessories && formData.accessories.length > 0) {
      tables.push({
        title: "รายการอุปกรณ์/ของแถม",
        columns: [
          { header: "ชื่ออุปกรณ์", accessor: "name" },
          { header: "ประเภท", accessor: "is_gift_text" },
          { header: "จำนวน", accessor: "quantity", align: "right" as const },
          {
            header: "ราคารวม",
            accessor: "total_price",
            align: "right" as const,
          },
        ],
        data: formData.accessories.map((a: any) => ({
          ...a,
          is_gift_text: a.is_gift === "Y" ? "ของแถม" : "ซื้อเพิ่ม",
          total_price: (
            (a.unit_price || 0) * (a.quantity || 1) -
            (a.discount || 0)
          ).toLocaleString("th-TH"),
        })),
      });
    }

    const summaryItems = [
      { label: "มูลค่าของแถม", value: giftTotal },
      { label: "ยอดรวมอุปกรณ์ (ซื้อเพิ่ม)", value: nonGiftTotal },
      {
        label: "ยอดรวมทั้งสิ้น",
        value: accessoryTotal,
        isTotal: true,
        colorClass: "text-primary-600",
      },
    ];

    return {
      title: "ยืนยันบันทึกการขายสด",
      headerTitle: "ข้อมูลใบสั่งขาย",
      headerFields,
      tables,
      summaryItems,
      note: "กรุณาตรวจสอบความถูกต้องของข้อมูลลูกค้าและการสั่งซื้อก่อนยืนยันบันทึก",
    };
  };

  const handleBeforeSubmit = () => {
    if (!formData.contractDate) {
      fireOnTop("ข้อมูลไม่ครบ", "กรุณาระบุวันทำสัญญา", "warning");
      return false;
    }
    if (!formData.firstName || !formData.lastName) {
      fireOnTop("ข้อมูลไม่ครบ", "กรุณากรอกชื่อ-นามสกุลลูกค้า", "warning");
      return false;
    }
    return buildSalesOrderConfirmData();
  };

  const handleConfirmSave = () => {
    fireOnTop("สำเร็จ", "บันทึกรายการขายเรียบร้อย", "success");
    resetAndGoForm();
    navigate("/sales/order");
  };

  const addAccessory = (source: "internal" | "external") => {
    if (!newAcc.code || !newAcc.name) {
      fireOnTop("ข้อมูลไม่ครบ", "กรุณากรอกรหัสและชื่ออุปกรณ์", "warning");
      return;
    }
    setField("accessories", [
      ...(formData.accessories ?? []),
      { ...newAcc, id: Date.now(), source },
    ]);
    setNewAcc({ ...emptyAccessory });
  };

  const removeAccessory = (id: number) =>
    setField(
      "accessories",
      (formData.accessories ?? []).filter((a: any) => a.id !== id),
    );

  const branchLookupData = activeBranches.map((b: any) => ({
    id: b.id,
    branch_code: b.branch_code ?? `BR-${b.id}`,
    branch_name: b.branch_name,
  }));

  const makeLookup = (key: string) =>
    Array.from(
      new Set((items as any[]).map((i: any) => i[key]).filter(Boolean)),
    ).map((v) => ({ [key]: v }));

  const bookingLookupData = makeLookup("bookingNo").map((v) => ({
    bookingNo: v.bookingNo,
  }));
  const quotationLookupData = makeLookup("quotationNo").map((v) => ({
    quotationNo: v.quotationNo,
  }));
  const chassisLookupData = makeLookup("chassisNo").map((v) => ({
    chassisNo: v.chassisNo,
  }));
  const paymentMethodLookupData = makeLookup("paymentMethod").map((v) => ({
    paymentMethod: v.paymentMethod,
  }));
  const salespersonLookupData = makeLookup("salespersonId").map((v) => ({
    salespersonId: v.salespersonId,
  }));
  const salesActivityLookupData = makeLookup("salesActivity").map((v) => ({
    salesActivity: v.salesActivity,
  }));
  const referrerLookupData = makeLookup("referrer").map((v) => ({
    referrer: v.referrer,
  }));
  const prefixLookupData = makeLookup("prefix").map((v) => ({
    prefix: v.prefix,
  }));
  const customerLookupDataFromItems = Array.from(
    new Map(
      (items as any[])
        .filter((i: any) => i.customerCode || i.customerName)
        .map((i: any) => [
          i.customerCode,
          {
            customerCode: i.customerCode,
            customerName: i.customerName,
            prefix: i.prefix ?? "",
            firstName: i.firstName ?? "",
            lastName: i.lastName ?? "",
          },
        ]),
    ).values(),
  );
  const customerLookupDataFromApi = customers.map((c: CtmCustomerRecord) => ({
    customerCode: c.customerCode,
    customerName:
      `${c.namePrefix || ""}${c.firstName || ""} ${c.lastName || ""}`.trim(),
    prefix: c.namePrefix || "",
    firstName: c.firstName || "",
    lastName: c.lastName || "",
  }));
  const customerLookupData =
    customerLookupDataFromItems.length > 0
      ? customerLookupDataFromItems
      : customerLookupDataFromApi;

  const hasCustomer =
    !!(formData as any).customerId || !!(formData as any).customer_id;

  const toolsCatalog = useMemo<ToolCatalogItem[]>(
    () => [
      {
        id: "print-sales-order",
        label: "พิมพ์ใบสั่งขาย",
        icon: TbPrinter,
        onClick: () =>
          Alert.info("กำลังพิมพ์ใบสั่งขาย...", "ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด"),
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
          title="บันทึกการขายสด"
          icon={TbReceipt2}
          onBack={handleGoBack}
          onInquiry={() => navigate("/sales/order/dashboard")}
          onCancel={handleGoBack}
          onNew={handleNew}
          newLabel="เพิ่มรายการใหม่"
          notifySave={{
            triggerId: "btn-sales-order-save",
            editingId,
            onCancel: handleGoBack,
            onSubmit: handleConfirmSave,
            onBeforeSubmit: handleBeforeSubmit,
            onDraft: saveDraft,
            formData,
            ConfirmModalComponent: SalesOrderConfirmModal,
          }}
          isNew={!editingId}
          saveLabel="บันทึกข้อมูล"
          leftActions={
            <CustomizableToolsDropdown
              catalog={toolsCatalog}
              fullCatalog={SALES_TOOLS_CATALOG}
              scope="sales-order"
            />
          }
        />
      }
    >
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        <div className="px-4 sm:px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-end">
          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 py-2 min-w-0">
            <InquiryButton
              title="สอบถามใบสั่งขาย"
              columns={[
                {
                  key: "saleDocumentNo",
                  label: "เลขที่เอกสาร",
                  width: "180px",
                },
                {
                  key: "contract_date_display",
                  label: "วันทำสัญญา",
                  width: "140px",
                },
                { key: "full_name", label: "ชื่อลูกค้า" },
                { key: "productCode", label: "รหัสสินค้า" },
              ]}
              data={[]}
              selectedRowId={editingId}
              selectOnRowClick
              onSelect={(_row) => {}}
              customTrigger={(onClick) => (
                <Button
                  variant="outline"
                  icon={TbReceipt2}
                  onClick={onClick}
                  className="h-8 text-xs px-3 font-semibold shadow-sm"
                >
                  สอบถามใบสั่งขาย
                </Button>
              )}
            />
            <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic whitespace-nowrap">
              {editingId ? `Edit / ${formData.saleDocumentNo}` : "New Record"}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          <SalesOrderForm
            formData={formData}
            setField={setField}
            accessories={accessories}
            editingId={editingId}
            handleNew={handleNew}
            handleSave={handleConfirmSave}
            handleEdit={handleNew}
            setViewMode={() => {}}
            inquiryRows={[]}
            selectedOrderId={editingId}
            activeBranches={activeBranches}
            setModal={setModal}
            hasCustomer={hasCustomer}
            customerLookupData={customerLookupData}
            bookingLookupData={bookingLookupData}
            quotationLookupData={quotationLookupData}
            chassisLookupData={chassisLookupData}
            paymentMethodLookupData={paymentMethodLookupData}
            setCustomerDetailOpen={setCustomerDetailOpen}
            setChassisDetailOpen={setChassisDetailOpen}
            navigate={navigate}
            newAcc={newAcc}
            setNewAcc={setNewAcc}
            addAccessory={addAccessory}
            removeAccessory={removeAccessory}
            accessoryTotal={accessoryTotal}
            giftTotal={giftTotal}
            giftVat={giftVat}
            nonGiftTotal={nonGiftTotal}
            paidOnBehalf={paidOnBehalf}
            totalWithGift={totalWithGift}
            setPricingDetailOpen={setPricingDetailOpen}
            paymentItems={paymentItems}
            setCashPaymentRowIdx={setCashPaymentRowIdx}
            setCashPaymentOpen={setCashPaymentOpen}
            onNewCustomerClick={() => setIsNewCustomerModalOpen(true)}
          />
        </div>
      </div>

      <OrderLookupModals
        modals={modals}
        setModal={setModal}
        formData={formData}
        setField={setField}
        branchLookupData={branchLookupData}
        customerLookupData={customerLookupData}
        bookingLookupData={bookingLookupData}
        quotationLookupData={quotationLookupData}
        chassisLookupData={chassisLookupData}
        paymentMethodLookupData={paymentMethodLookupData}
        salespersonLookupData={salespersonLookupData}
        salesActivityLookupData={salesActivityLookupData}
        referrerLookupData={referrerLookupData}
        prefixLookupData={prefixLookupData}
        customerDetailOpen={customerDetailOpen}
        setCustomerDetailOpen={setCustomerDetailOpen}
        chassisDetailOpen={chassisDetailOpen}
        setChassisDetailOpen={setChassisDetailOpen}
        pricingDetailOpen={pricingDetailOpen}
        setPricingDetailOpen={setPricingDetailOpen}
        cashPaymentOpen={cashPaymentOpen}
        setCashPaymentOpen={setCashPaymentOpen}
        cashPaymentRowIdx={cashPaymentRowIdx}
        paymentItems={paymentItems}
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
    </StepFormLayout>
  );
};

export default SalesOrderPage;
