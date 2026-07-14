import { useState } from "react";
import Swal from "sweetalert2";
import { useSetupBranch } from "@/regionAPI/og/og_branch";
import { useSalesOrder } from "@/regionAPI/sl/sl_sales_order/hooks/useSalesOrder";

export const useSalesAgent = () => {
  const {
    formData,
    setField,
    resetForm,
    submitOrder,
    items,
    addItem,
  } = useSalesOrder();

  const { items: branches } = useSetupBranch();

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

  const customerLookupData = Array.from(
    new Map(
      (items as any[])
        .filter((item: any) => item.customerCode || item.customerName)
        .map((item: any) => [
          item.customerCode,
          { customerCode: item.customerCode, customerName: item.customerName },
        ]),
    ).values(),
  );

  return {
    formData,
    setField,
    isTransactionActive,
    setIsTransactionActive,
    openNew,
    handleSave,
    activeBranches,
    setModalOpen,
    modalState,
    branchLookupData,
    customerLookupData,
    prefixLookupData: makeLookup("prefix"),
    paymentMethodLookupData: makeLookup("paymentMethod"),
    salespersonLookupData: makeLookup("salespersonId"),
    salesActivityLookupData: makeLookup("salesActivity"),
    referrerLookupData: makeLookup("referrer"),
  };
};
