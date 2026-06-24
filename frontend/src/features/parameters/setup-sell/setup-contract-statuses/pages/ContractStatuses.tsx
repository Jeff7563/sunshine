import { useEffect, useMemo, useState, useRef } from "react";
import { TbX, TbFileText } from "react-icons/tb";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import { LookupInput } from '@/components';
import type { LookupColumn } from "@/components/forms/LookupModal";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import { DashboardMainTable } from '@/components';
import { filterItems } from "../../../shared/utils/filterUtils";
import { useCtmDocContractStatusType } from '@/regionAPI/ctm/ctm_doc_contract_status_type/hook';
import type { CtmDocContractStatusTypeRecord, CtmDocContractStatusTypeUpsertPayload } from '@/regionAPI/ctm/ctm_doc_contract_status_type/types';
import type { ColumnDefinition  } from '@/components';
import { MOCK_CONTRACT_STATUSES } from "@/mocks";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";

const CONTRACT_STATUS_LOOKUP_DATA = MOCK_CONTRACT_STATUSES.map((status) => ({
  ...status,
  payment_notification: "notify" as const,
}));

const DEFAULT_READONLY_CODE = "STS_NORMAL";
const DEFAULT_READONLY_DESCRIPTION = "Status ป: Normal Debtor";

const defaultFormData: CtmDocContractStatusTypeUpsertPayload = {
  code: "",
  name: "",
  remark: "notify",
  is_active: true,
};

const ContractStatuses = () => {
  const { data, loading, createItem, updateItem, deleteItem } = useCtmDocContractStatusType();
  const [items, setItems] = useState<CtmDocContractStatusTypeRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<CtmDocContractStatusTypeUpsertPayload>(defaultFormData);
  const [searchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const contractStatusLookupColumns: LookupColumn[] = [
    { key: "code", label: "รหัสสถานะ" },
    { key: "description", label: "คำอธิบายสถานะ" },
    { key: "payment_notification", label: "การแจ้งเตือนการชำระเงิน" },
  ];

  const getContractStatusDisplay = (
    code: string,
    statusItems: CtmDocContractStatusTypeRecord[],
  ): string => {
    if (!code) return "";
    const selected = statusItems.find((item) => item.code === code);
    if (!selected) return code;
    return `${selected.code} - ${selected.name}`;
  };

  const getPaymentNotificationLabel = (value: string): string => {
    return value === "notify" ? "แจ้งเตือน" : "ไม่แจ้งเตือน";
  };

  const isDefaultReadOnly = (item: CtmDocContractStatusTypeRecord): boolean => {
    return (
      item.code === DEFAULT_READONLY_CODE ||
      item.name === DEFAULT_READONLY_DESCRIPTION
    );
  };

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["code", "name", "remark"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<CtmDocContractStatusTypeRecord>[] = [
    {
      header: "รหัสสถานะสัญญา",
      key: "code",
      width: "15%",
    },
    {
      header: "คำอธิบายสถานะ",
      key: "name",
      width: "30%",
      render: (item) =>
        isDefaultReadOnly(item) ? (
          <span className="text-sm font-medium text-gray-800">
            {item.name}
          </span>
        ) : (
          item.name
        ),
    },
    {
      header: "การแจ้งเตือนการชำระเงิน",
      align: "center",
      width: "20%",
      render: (item) => (
        <span
          className={`text-sm font-medium ${
            item.remark === "notify"
              ? "text-green-600"
              : "text-gray-600"
          }`}
        >
          {getPaymentNotificationLabel(item.remark || "notify")}
        </span>
      ),
    },
        {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item) => (
        <span
          className={
            item.is_active !== false ? "text-green-600" : "text-red-600"
          }
        >
          {item.is_active !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
        {
      header: "จัดการ",
      align: "center",
      width: "15%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const validateForm = () => {
    if (!formData.code.trim() || !formData.name.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาระบุรหัสสถานะและคำอธิบายสถานะ");
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      if (editingId !== null) {
        await updateItem(editingId, formData);
      } else {
        await createItem(formData);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving contract status:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถบันทึกข้อมูลสถานะสัญญาได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: CtmDocContractStatusTypeRecord) => {
    if (isDefaultReadOnly(item)) {
      Alert.warning(
        "ไม่สามารถแก้ไขได้",
        "สถานะนี้เป็นค่าเริ่มต้นและไม่สามารถแก้ไขได้",
      );
      return;
    }
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      remark: item.remark || "notify",
      is_active: item.is_active ?? true,
      min_age: item.min_age,
      max_age: item.max_age,
      min_income: item.min_income,
      max_income: item.max_income,
      score: item.score,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const item = items.find((i) => i.id === id);
    if (item && isDefaultReadOnly(item)) {
      Alert.warning(
        "ไม่สามารถลบได้",
        "สถานะนี้เป็นค่าเริ่มต้นและไม่สามารถลบได้",
      );
      return;
    }

    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    try {
      await deleteItem(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting contract status:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลสถานะสัญญาได้",
      );
    }
  };

  const headerActions = (
    <>
      {!showForm && editingId === null && (
        <SetupAddButton onClick={() => setShowForm(true)} />
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สถานะสัญญา"
        subtitle="จัดการข้อมูลสถานะสัญญาที่ใช้ในระบบ"
        icon={TbFileText}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={
            editingId !== null
              ? "แก้ไขข้อมูลสถานะสัญญา"
              : "เพิ่มข้อมูลสถานะสัญญาใหม่"
          }
          icon={TbFileText}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <LookupInput
                label="รหัสสถานะสัญญา"
                placeholder="เลือกรหัสสถานะ..."
                value={formData.code}
                onChange={(value) => setFormData({ ...formData, code: value })}
                onSelect={(item) => {
                  setFormData({
                    ...formData,
                    code: String(item.code ?? ""),
                    name: String(item.description ?? ""),
                    remark:
                      (item.payment_notification as
                        | "notify"
                        | "do_not_notify") || "notify",
                  });
                }}
                lookupColumns={contractStatusLookupColumns}
                lookupData={(CONTRACT_STATUS_LOOKUP_DATA as any)?.filter((item: any) => item.is_active !== false)}
                lookupTitle="เลือกรหัสสถานะสัญญา"
                displayValue={getContractStatusDisplay(formData.code, items)}
                required
              />
            </div>
            <FormInput
              label="คำอธิบายสถานะ"
              placeholder="ระบุคำอธิบายสถานะ"
              value={formData.name}
              onChange={(value) =>
                setFormData({ ...formData, name: String(value) })
              }
              required
            />
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                การแจ้งเตือนการชำระเงิน
              </label>
              <div className="flex items-center gap-6">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentNotification"
                    value="notify"
                    checked={formData.remark === "notify"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        remark: e.target.value as
                          | "notify"
                          | "do_not_notify",
                      })
                    }
                    className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700">แจ้งเตือน</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentNotification"
                    value="do_not_notify"
                    checked={formData.remark === "do_not_notify"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        remark: e.target.value as
                          | "notify"
                          | "do_not_notify",
                      })
                    }
                    className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700">ไม่แจ้งเตือน</span>
                </label>
                <div>
                  <span className="text-sm text-gray-500 italic">
                    *สถานะ ป ลูกหนี้ปกติ เป็นค่า Default แก้ไม่ได้
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center">
              <IsActive
                value={Boolean(formData.is_active ?? true)}
                onChange={(v) => setFormData({ ...formData, is_active: v })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex items-center gap-2 bg-primary-500 text-primary-text px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving
                ? "กำลังบันทึก..."
                : editingId !== null
                  ? "บันทธการแก้ไข"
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
        title="รายการสถานะสัญญา"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={filteredItems}
        loading={loading}
        headerActions={headerActions}
      />
    </div>
  );
};

export default ContractStatuses;
