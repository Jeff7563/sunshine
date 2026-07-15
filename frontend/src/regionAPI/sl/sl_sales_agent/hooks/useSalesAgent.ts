import { useState } from "react";
import Swal from "sweetalert2";
import { useSetupBranch } from "@/regionAPI/og/og_branch";
import { useCtmCustomers } from "@/regionAPI/ctm/ctm_customers";
import type { CtmCustomerRecord } from "@/regionAPI/ctm/ctm_customers";
import { useSalesOrder } from "@/regionAPI/sl/sl_sales_order/hooks/useSalesOrder";

export const SALES_AGENT_DRAFT_STORAGE_KEY = "draft_sl_sales_agent";
export type { SalesOrderDraftPayload as SalesAgentDraftPayload } from "@/regionAPI/sl/sl_sales_order/hooks/useSalesOrder";

export const useSalesAgent = () => {
  const {
    formData,
    setField,
    resetForm,
    submitOrder,
    items,
    addItem,
    drafts,
    saveDraft,
    loadDraft,
    deleteDraft,
  } = useSalesOrder(SALES_AGENT_DRAFT_STORAGE_KEY);

  const { items: branches } = useSetupBranch();
  const { data: customers } = useCtmCustomers();

  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [modalState, setModalState] = useState<Record<string, boolean>>({});
  const setModalOpen = (modalName: string, isOpen: boolean) =>
    setModalState((prev) => ({ ...prev, [modalName]: isOpen }));

  const activeBranches = branches.filter((b) => b.is_active);

  const fireOnTop = (
    title: string,
    text: string,
    icon: "warning" | "success",
  ) =>
    Swal.fire({
      title,
      text,
      icon,
      didOpen: () => {
        const container = Swal.getContainer();
        if (container) container.style.zIndex = "12000";
      },
    });

  const openNew = () => {
    if (isTransactionActive) {
      Swal.fire({
        title: "ยืนยันยกเลิกรายการ?",
        text: "ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: localStorage.getItem("primaryColor") || "#f97316",
        cancelButtonColor: "#9ca3af",
        confirmButtonText: "ยืนยัน",
        cancelButtonText: "ไม่",
      }).then((result) => {
        if (result.isConfirmed) {
          resetForm();
          setIsTransactionActive(false);
        }
      });
    } else {
      resetForm();
      setIsTransactionActive(true);
    }
  };

  const handleSave = () => {
    if (!formData.contractDate) {
      fireOnTop("ข้อมูลไม่ครบ", "กรุณาระบุวันทำสัญญา", "warning");
      return;
    }
    if (!formData.firstName || !formData.lastName) {
      fireOnTop("ข้อมูลไม่ครบ", "กรุณากรอกชื่อ-นามสกุลลูกค้า", "warning");
      return;
    }

    const payload = submitOrder();
    if (addItem) {
      addItem(payload);
    }
    fireOnTop("สำเร็จ", "บันทึกรายการขายเอเยนต์เรียบร้อย", "success");
    setIsTransactionActive(false);
  };

  const makeLookup = (key: string) =>
    Array.from(
      new Set((items as any[]).map((item: any) => item[key]).filter(Boolean)),
    ).map((value) => ({ [key]: value }));

  const branchLookupData = activeBranches.map((b: any) => ({
    id: b.id,
    branch_code: b.branch_code ?? `BR-${b.id}`,
    branch_name: b.branch_name ?? b.og_branch_name,
  }));

  const customerLookupDataFromItems = Array.from(
    new Map(
      (items as any[])
        .filter((item: any) => item.customerCode || item.customerName)
        .map((item: any) => [
          item.customerCode,
          {
            customerCode: item.customerCode,
            customerName: item.customerName,
            prefix: item.prefix ?? "",
            firstName: item.firstName ?? "",
            lastName: item.lastName ?? "",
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

  return {
    formData,
    setField,
    items,
    isTransactionActive,
    setIsTransactionActive,
    openNew,
    handleSave,
    activeBranches,
    setModalOpen,
    modalState,
    branchLookupData,
    bookingLookupData: makeLookup("bookingNo"),
    quotationLookupData: makeLookup("quotationNo"),
    customerLookupData,
    paymentMethodLookupData: makeLookup("paymentMethod"),
    salespersonLookupData: makeLookup("salespersonId"),
    salesActivityLookupData: makeLookup("salesActivity"),
    referrerLookupData: makeLookup("referrer"),
    drafts,
    saveDraft,
    loadDraft,
    deleteDraft,
  };
};
