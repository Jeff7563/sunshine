import { useState, useMemo, useRef, useEffect } from "react";
import { TbEdit, TbTrash, TbPlus, TbX, TbReceipt } from "react-icons/tb";
import { FaPiggyBank } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import LookupInput from "../../../../../components/LookupInput";
import type { LookupColumn } from "../../../../../components/LookupModal";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { filterItems } from "../../../shared/utils/filterUtils";

import type { PaymentTypeFormData, PaymentTypeItem } from "../types";
import {
  MOCK_CHART_OF_ACCOUNTS as CHART_OF_ACCOUNTS_DATA,
  MOCK_PAYMENT_CODES as PAYMENT_CODE_LOOKUP_DATA,
} from "@/mocks";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const getPaymentCodeDisplay = (code: string): string => {
  if (!code) return "";
  const selected = PAYMENT_CODE_LOOKUP_DATA.find((item) => item.code === code);
  if (!selected) return code;
  return `${selected.code} - ${selected.name}`;
};

const getReceivingAccountDisplay = (code: string): string => {
  if (!code) return "";
  const selected = CHART_OF_ACCOUNTS_DATA.find(
    (item) => item.account_code === code,
  );
  if (!selected) return code;
  return `${selected.account_code} - ${selected.account_name}`;
};

const getPaymentAccountDisplay = (code: string): string => {
  if (!code) return "";
  const selected = CHART_OF_ACCOUNTS_DATA.find(
    (item) => item.account_code === code,
  );
  if (!selected) return code;
  return `${selected.account_code} - ${selected.account_name}`;
};

const emptyFormData: PaymentTypeFormData = {
  payment_code: "",
  payment_name: "",
  receiving_account_code: "",
  receiving_account_name: "",
  payment_account_code: "",
  payment_account_name: "",
  description: "",
  issue_receipt_immediately: false,
  send_to_payin: false,
  is_active: true,
};

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const PaymentTypeSetup = () => {
  const [items, setItems] = useState<PaymentTypeItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<PaymentTypeFormData>({
    ...emptyFormData,
  });
  const [searchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const paymentCodeLookupColumns: LookupColumn[] = [
    { key: "code", label: "รหัสชำระเงิน" },
    { key: "name", label: "ชื่อวิธีชำระเงิน" },
    { key: "description", label: "รายละเอียด" },
  ];

  const receivingAccountLookupColumns: LookupColumn[] = [
    { key: "account_code", label: "รหัสบัญชี" },
    { key: "account_name", label: "ชื่อบัญชี" },
    { key: "account_type", label: "ประเภท" },
    { key: "account_group", label: "กลุ่มบัญชี" },
  ];

  const paymentAccountLookupColumns: LookupColumn[] = [
    { key: "account_code", label: "รหัสบัญชี" },
    { key: "account_name", label: "ชื่อบัญชี" },
    { key: "account_type", label: "ประเภท" },
    { key: "account_group", label: "กลุ่มบัญชี" },
  ];

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["payment_code", "payment_name"],
      }),
    [items, searchTerm],
  );

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Calculate paginated data
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  const columns: ColumnDefinition<PaymentTypeItem>[] = [
    {
      header: "รหัสการชำระเงิน",
      key: "payment_code",
      width: "15%",
      render: (item) => (
        <span className="font-medium text-gray-900">{item.payment_code}</span>
      ),
    },
    {
      header: "ชื่อวิธีชำระเงิน",
      key: "payment_name",
      width: "15%",
      render: (item) => (
        <span className="text-sm text-gray-700">{item.payment_name}</span>
      ),
    },
    {
      header: "บัญชีรับเงิน",
      key: "receiving_account_code",
      width: "18%",
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">
            {item.receiving_account_code}
          </div>
          <div className="text-xs text-gray-500">
            {item.receiving_account_name || "-"}
          </div>
        </div>
      ),
    },
    {
      header: "บัญชีจ่ายเงิน",
      key: "payment_account_code",
      width: "18%",
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">
            {item.payment_account_code}
          </div>
          <div className="text-xs text-gray-500">
            {item.payment_account_name || "-"}
          </div>
        </div>
      ),
    },
    {
      header: "ออกใบเสร็จทันที",
      key: "issue_receipt_immediately",
      width: "12%",
      align: "center",
      render: (item) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            item.issue_receipt_immediately
              ? "bg-green-100 text-green-800"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          {item.issue_receipt_immediately ? "ใช่" : "ไม่ใช่"}
        </span>
      ),
    },
    {
      header: "ส่งไป Pay-in",
      key: "send_to_payin",
      width: "10%",
      align: "center",
      render: (item) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            item.send_to_payin
              ? "bg-blue-100 text-blue-800"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          {item.send_to_payin ? "ใช่" : "ไม่ใช่"}
        </span>
      ),
    },
    {
      header: "สถานะ",
      align: "center",
      width: "7%",
      render: (item) => (
        <div className="flex justify-center">
          <span
            className={
              item.is_active !== false ? "text-green-600" : "text-red-600"
            }
          >
            {item.is_active !== false ? "เปิด" : "ปิด"}
          </span>
        </div>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(item);
            }}
            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            title="แก้ไข"
          >
            <TbEdit className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(item.id);
            }}
            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            title="ลบ"
          >
            <TbTrash className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const validateForm = () => {
    if (!formData.payment_code.trim() || !formData.payment_name.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสและชื่อวิธีชำระเงิน");
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData({ ...emptyFormData });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      if (editingId !== null) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === editingId ? { ...formData, id: editingId } : item,
          ),
        );
      } else {
        const newId =
          items.length > 0 ? Math.max(...items.map((i) => i.id)) + 1 : 1;
        setItems((prev) => [...prev, { ...formData, id: newId }]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving payment type:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: PaymentTypeItem) => {
    setEditingId(item.id);
    setFormData({
      payment_code: item.payment_code,
      payment_name: item.payment_name,
      receiving_account_code: item.receiving_account_code,
      receiving_account_name: item.receiving_account_name,
      payment_account_code: item.payment_account_code,
      payment_account_name: item.payment_account_name,
      description: item.description,
      issue_receipt_immediately: item.issue_receipt_immediately,
      send_to_payin: item.send_to_payin,
      is_active: item.is_active,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // const handleToggleActive = async (id: number, value: boolean) => {
  //   setItems((prev) =>
  //     prev.map((item) =>
  //       item.id === id ? { ...item, is_active: value } : item,
  //     ),
  //   );
  //   await Alert.success("อัพเดตสถานะ", "สถานะถูกอัพเดตเรียบร้อยแล้ว");
  // };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    setItems((prev) => prev.filter((item) => item.id !== id));
    await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
  };

  const headerActions = (
    <>
      {!showForm && editingId === null && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
        >
          <TbPlus className="w-4 h-4" />
          เพิ่มข้อมูล
        </button>
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประเภทการชำระเงิน"
        subtitle="ตั้งค่าประเภทการชำระเงินและบัญชีที่เกี่ยวข้อง"
        icon={FaPiggyBank}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={
            editingId !== null
              ? "แก้ไขข้อมูลประเภทการชำระเงิน"
              : "เพิ่มประเภทการชำระเงินใหม่"
          }
          icon={TbReceipt}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <LookupInput
                label="รหัสประเภท"
                displayValue={getPaymentCodeDisplay(formData.payment_code)}
                placeholder="เลือกรหัสการชำระเงิน..."
                value={formData.payment_code}
                onChange={(value) =>
                  setFormData({ ...formData, payment_code: value })
                }
                onSelect={(item) => {
                  setFormData({
                    ...formData,
                    payment_code: String((item as any).code ?? ""),
                  });
                }}
                lookupColumns={paymentCodeLookupColumns}
                lookupData={PAYMENT_CODE_LOOKUP_DATA}
                lookupTitle="เลือกรหัสการชำระเงิน"
                required
              />
            </div>
            <FormInput
              label="ชื่อประเภท"
              placeholder="ระบุชื่อวิธีชำระเงิน (เช่น เงินสด, บัตรเครดิต)"
              value={formData.payment_name}
              onChange={(value) =>
                setFormData({ ...formData, payment_name: String(value) })
              }
              required
            />
            <div>
              <LookupInput
                label="รหัสบัญชีรับเงิน"
                placeholder="เลือกบัญชีรับเงิน..."
                value={formData.receiving_account_code}
                displayValue={getReceivingAccountDisplay(
                  formData.receiving_account_code,
                )}
                onChange={(value) =>
                  setFormData({ ...formData, receiving_account_code: value })
                }
                onSelect={(item) => {
                  setFormData({
                    ...formData,
                    receiving_account_code: String(
                      (item as any).account_code ?? "",
                    ),
                    receiving_account_name: String(
                      (item as any).account_name ?? "",
                    ),
                  });
                }}
                lookupColumns={receivingAccountLookupColumns}
                lookupData={CHART_OF_ACCOUNTS_DATA}
                lookupTitle="เลือกบัญชีรับเงิน (Inbound)"
              />
            </div>
            <div>
              <LookupInput
                label="รหัสบัญชีจ่ายเงิน"
                placeholder="เลือกบัญชีจ่ายเงิน..."
                value={formData.payment_account_code}
                displayValue={getPaymentAccountDisplay(
                  formData.payment_account_code,
                )}
                onChange={(value) =>
                  setFormData({ ...formData, payment_account_code: value })
                }
                onSelect={(item) => {
                  setFormData({
                    ...formData,
                    payment_account_code: String(
                      (item as any).account_code ?? "",
                    ),
                    payment_account_name: String(
                      (item as any).account_name ?? "",
                    ),
                  });
                }}
                lookupColumns={paymentAccountLookupColumns}
                lookupData={CHART_OF_ACCOUNTS_DATA}
                lookupTitle="เลือกบัญชีจ่ายเงิน (Outbound)"
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3">
              <FormInput
                label="รายละเอียด"
                placeholder="ระบุรายละเอียดเพิ่มเติมหรือเงื่อนไข..."
                value={formData.description}
                onChange={(value) =>
                  setFormData({ ...formData, description: String(value) })
                }
                type="textarea"
                rows={4}
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3 flex flex-col gap-3">
              <label className="block text-sm font-semibold text-gray-600">
                เงื่อนไข
              </label>
              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.issue_receipt_immediately}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        issue_receipt_immediately: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <span className="text-sm text-gray-700">ออกใบเสร็จทันที</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.send_to_payin}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        send_to_payin: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <span className="text-sm text-gray-700">ส่ง payin</span>
                </label>
              </div>
            </div>
            <div className="md:col-span-2 lg:col-span-3 flex items-center justify-end gap-3 mt-2">
              <IsActive
                value={formData.is_active}
                onChange={(v) => setFormData({ ...formData, is_active: v })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving
                ? "กำลังบันทึก..."
                : editingId !== null
                  ? "บันทึกการแก้ไข"
                  : "บันทึกข้อมูล"}
            </button>
            <button
              onClick={resetForm}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          </div>
        </FormSection>
      )}

      <DashboardMainTable
        title="รายการประเภทการชำระเงิน"
        subtitle={`${filteredItems.length} รายการ`}
        icon={TbReceipt}
        columns={columns}
        data={paginatedItems}
        loading={false}
        headerActions={headerActions}
        pagination={{
          currentPage,
          totalItems: filteredItems.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
          pageSizeOptions: PAGE_SIZE_OPTIONS,
        }}
      />
    </div>
  );
};

export default PaymentTypeSetup;
