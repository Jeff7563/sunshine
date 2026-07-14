import { useRef, useState, type ChangeEvent } from "react";
import Swal from "sweetalert2";
import { usePagination } from "@/regionAPI/hooks/usePagination";
import { formatDateBuddhist as formatDate } from "@/utils/core/format";
import { useSetupBranch } from "@/regionAPI/og/og_branch";
import { useSalesOrder } from "@/regionAPI/sl/sl_sales_order/hooks/useSalesOrder";

export const SALES_AGENT_DRAFT_STORAGE_KEY = "draft_sl_sales_agent";
export type { SalesOrderDraftPayload as SalesAgentDraftPayload } from "@/regionAPI/sl/sl_sales_order/hooks/useSalesOrder";

type SalesAgentTab =
  | "customer"
  | "accessories"
  | "pricing"
  | "activities"
  | "payment"
  | "notes";

export const useSalesAgent = () => {
  const {
    formData,
    setField,
    resetForm,
    submitOrder,
    items,
    addItem,
    updateItem,
    deleteItem,
    completeItem,
    drafts,
    saveDraft,
    loadDraft,
    deleteDraft,
  } = useSalesOrder(SALES_AGENT_DRAFT_STORAGE_KEY);

  const { items: branches } = useSetupBranch();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [activeTab, setActiveTab] = useState<SalesAgentTab>("customer");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [modalState, setModalState] = useState<Record<string, boolean>>({});
  const setModalOpen = (modalName: string, isOpen: boolean) =>
    setModalState((prev) => ({ ...prev, [modalName]: isOpen }));

  const importExcelRef = useRef<HTMLInputElement | null>(null);

  const activeBranches = branches.filter((b) => b.is_active);
  const filteredItems = (items as any[]).filter(
    (item) =>
      item.saleDocumentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.customerCode?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const {
    currentPage,
    pageSize,
    paginatedItems,
    totalItems,
    setCurrentPage,
    setPageSize,
  } = usePagination(filteredItems);

  const paymentItems: any[] = formData.paymentItems ?? [
    {
      id: Date.now(),
      paidBy: "",
      label: "",
      hasTax: false,
      amount: 0,
      discount: 0,
    },
  ];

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
      // ยกเลิกรายการ — ถามยืนยันก่อน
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
          setEditingId(null);
          setActiveTab("customer");
          setIsTransactionActive(false);
          setIsFormOpen(false);
        }
      });
    } else {
      // เริ่มรายการใหม่
      resetForm();
      setEditingId(null);
      setActiveTab("customer");
      setIsTransactionActive(true);
      setIsFormOpen(true);
    }
  };

  const openEdit = (id: number) => {
    const item = (items as any[]).find((i: any) => i.id === id);
    if (!item) return;
    setEditingId(id);
    setSelectedOrderId(id);
    setActiveTab("customer");
    setIsFormOpen(true);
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
    if (editingId && updateItem) {
      updateItem(editingId, payload);
      fireOnTop("สำเร็จ", "แก้ไขรายการขายเอเยนต์", "success");
    } else if (addItem) {
      addItem(payload);
      fireOnTop("สำเร็จ", "บันทึกรายการขายเอเยนต์เรียบร้อย", "success");
    } else {
      fireOnTop("สำเร็จ", "บันทึกรายการขายเอเยนต์เรียบร้อย (uiup)", "success");
    }
    setIsFormOpen(false);
  };

  const handleDelete = async (id: number) => {
    const r = await Swal.fire({
      title: "ยืนยันการยกเลิก",
      text: "ต้องการยกเลิกรายการขายเอเยนต์นี้?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "ยกเลิกรายการ",
      cancelButtonText: "ไม่",
    });

    if (r.isConfirmed && deleteItem) {
      deleteItem(id);
      Swal.fire("ยกเลิกแล้ว", "", "success");
    }
  };

  const handleComplete = async (id: number) => {
    const r = await Swal.fire({
      title: "ยืนยันการปิดการขาย",
      text: "ต้องการปิดรายการขายเอเยนต์นี้?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#10b981",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "ปิดการขาย",
      cancelButtonText: "ยกเลิก",
    });

    if (r.isConfirmed && completeItem) {
      completeItem(id);
      Swal.fire("สำเร็จ", "ปิดรายการขายเอเยนต์เรียบร้อย", "success");
    }
  };

  const parseNumericValue = (value: unknown) => {
    if (typeof value === "number") return Number.isFinite(value) ? value : 0;
    if (value == null) return 0;
    const normalized = String(value).replace(/,/g, "").trim();
    if (!normalized) return 0;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const getRowValue = (row: Record<string, unknown>, aliases: string[]) => {
    const normalizedMap = new Map<string, unknown>();
    Object.keys(row).forEach((key) => {
      const normalizedKey = key.toLowerCase().replace(/[\s_\-.]/g, "");
      normalizedMap.set(normalizedKey, row[key]);
    });

    for (const alias of aliases) {
      const normalizedAlias = alias.toLowerCase().replace(/[\s_\-.]/g, "");
      if (normalizedMap.has(normalizedAlias)) {
        return normalizedMap.get(normalizedAlias);
      }
    }
    return undefined;
  };

  const importPaymentItemsFromExcel = async (file: File) => {
    try {
      const XLSX = await import("xlsx");
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];

      if (!firstSheetName) {
        fireOnTop("ไม่พบข้อมูล", "ไม่พบชีตในไฟล์ Excel ที่เลือก", "warning");
        return;
      }

      const sheet = workbook.Sheets[firstSheetName];
      if (!sheet) {
        fireOnTop(
          "ไม่พบข้อมูล",
          "ไม่สามารถอ่านชีตจากไฟล์ Excel ได้",
          "warning",
        );
        return;
      }

      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: "",
      });

      if (!rows.length) {
        fireOnTop(
          "ไม่พบข้อมูล",
          "ไฟล์ Excel ไม่มีข้อมูลสำหรับนำเข้า",
          "warning",
        );
        return;
      }

      const mappedRows = rows
        .map((row, index) => {
          const chassisNo = String(
            getRowValue(row, ["chassisNo", "chassis", "เลขตัวถัง", "เลขถัง"]) ??
              "",
          ).trim();
          const productCode = String(
            getRowValue(row, ["productCode", "product", "รหัสสินค้า"]) ?? "",
          ).trim();
          const salePrice = parseNumericValue(
            getRowValue(row, ["salePrice", "price", "ราคาขาย"]),
          );
          const vatRate =
            parseNumericValue(
              getRowValue(row, ["vatRate", "vat", "อัตราภาษี"]),
            ) ||
            (formData.vatRate ?? 7);
          const remark = String(
            getRowValue(row, ["remark", "หมายเหตุ"]) ?? "",
          ).trim();
          const creditNote = String(
            getRowValue(row, ["creditNote", "ใบลดหนี้"]) ?? "",
          ).trim();

          if (
            !chassisNo &&
            !productCode &&
            !salePrice &&
            !remark &&
            !creditNote
          ) {
            return null;
          }

          return {
            id: Date.now() + index,
            chassisNo,
            productCode,
            salePrice,
            productValue: 0,
            vat: 0,
            salePriceIncVat: 0,
            vatRate,
            remark,
            creditNote,
          };
        })
        .filter(Boolean) as any[];

      if (!mappedRows.length) {
        fireOnTop(
          "ไม่พบข้อมูล",
          "ไม่พบแถวที่มีข้อมูลใช้งานได้ในไฟล์ Excel",
          "warning",
        );
        return;
      }

      setField("paymentItems", [...paymentItems, ...mappedRows]);
      Swal.fire({
        icon: "success",
        title: "นำเข้าไฟล์สำเร็จ",
        text: `นำเข้ารายการจาก Excel จำนวน ${mappedRows.length} แถว`,
        didOpen: () => {
          const container = Swal.getContainer();
          if (container) container.style.zIndex = "12000";
        },
      });
    } catch {
      fireOnTop(
        "นำเข้าไม่สำเร็จ",
        "ไม่สามารถอ่านไฟล์ Excel ได้ กรุณาตรวจสอบรูปแบบไฟล์",
        "warning",
      );
    }
  };

  const handleExcelImportChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await importPaymentItemsFromExcel(file);
    event.target.value = "";
  };

  const inquiryRows = filteredItems.map((item: any) => ({
    ...item,
    contract_date_display: formatDate(item.contractDate),
    full_name: item.customerName,
  }));

  const branchLookupData = activeBranches.map((b: any) => ({
    id: b.id,
    branch_code: b.branch_code ?? `BR-${b.id}`,
    branch_name: b.branch_name,
  }));

  const bookingLookupData = Array.from(
    new Set(
      (items as any[]).map((item: any) => item.bookingNo).filter(Boolean),
    ),
  ).map((bookingNo) => ({ bookingNo }));

  const quotationLookupData = Array.from(
    new Set(
      (items as any[]).map((item: any) => item.quotationNo).filter(Boolean),
    ),
  ).map((quotationNo) => ({ quotationNo }));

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

  const prefixLookupData = Array.from(
    new Set((items as any[]).map((item: any) => item.prefix).filter(Boolean)),
  ).map((prefix) => ({ prefix }));

  const chassisLookupData = Array.from(
    new Set(
      (items as any[]).map((item: any) => item.chassisNo).filter(Boolean),
    ),
  ).map((chassisNo) => ({ chassisNo }));

  const licensePlateLookupData = Array.from(
    new Set(
      (items as any[]).map((item: any) => item.licensePlate).filter(Boolean),
    ),
  ).map((licensePlate) => ({ licensePlate }));

  const paymentMethodLookupData = Array.from(
    new Set(
      (items as any[]).map((item: any) => item.paymentMethod).filter(Boolean),
    ),
  ).map((paymentMethod) => ({ paymentMethod }));

  const salespersonLookupData = Array.from(
    new Set(
      (items as any[]).map((item: any) => item.salespersonId).filter(Boolean),
    ),
  ).map((salespersonId) => ({ salespersonId }));

  const salesActivityLookupData = Array.from(
    new Set(
      (items as any[]).map((item: any) => item.salesActivity).filter(Boolean),
    ),
  ).map((salesActivity) => ({ salesActivity }));

  const referrerLookupData = Array.from(
    new Set((items as any[]).map((item: any) => item.referrer).filter(Boolean)),
  ).map((referrer) => ({ referrer }));

  return {
    formData,
    setField,
    resetForm,
    isFormOpen,
    setIsFormOpen,
    isTransactionActive,
    setIsTransactionActive,
    activeTab,
    setActiveTab,
    editingId,
    searchTerm,
    setSearchTerm,
    selectedOrderId,
    setSelectedOrderId,
    openNew,
    openEdit,
    handleSave,
    handleDelete,
    handleComplete,
    currentPage,
    pageSize,
    paginatedItems,
    totalItems,
    setCurrentPage,
    setPageSize,
    filteredItems,
    paymentItems,
    activeBranches,
    importExcelRef,
    handleExcelImportChange,

    setModalOpen,
    modalState,
    inquiryRows,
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
    drafts,
    saveDraft,
    loadDraft,
    deleteDraft,
  };
};
