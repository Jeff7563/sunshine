import { useRef } from "react";
import { FaReceipt } from "react-icons/fa6";
import { LookupInput } from "@/components";
import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components";
import ActionButtons from "@/components/setup/ActionButtons";
import NotifySave from "@/components/notifysave/NotifySave";
import { useReturnedCheckReasonPage } from "@/regionAPI/bk/bk_returned_check_reason/useReturnedCheckReasonPage";
import type { BkReturnedCheckReason } from "@/regionAPI/bk/bk_returned_check_reason/types";

const RETURNED_CHECK_REASON_LOOKUP_DATA: BkReturnedCheckReason[] = [];

const returnedCheckReasonLookupColumns: {
  key: string;
  label: string;
  width?: string;
}[] = [
  { key: "returned_check_code", label: "รหัสการคืนเช็ค" },
  { key: "description", label: "คำนิยาม" },
];

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const ReturnedCheckReasonPage = () => {
  const formSectionRef = useRef<HTMLDivElement>(null);

  const {
    editingId,
    formData,
    updateField,
    setFormData,
    searchTerm,
    setSearchTerm,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
    items,
  } = useReturnedCheckReasonPage();

  const handleEditWithScroll = (item: BkReturnedCheckReason) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const columns: ColumnDefinition<BkReturnedCheckReason>[] = [
    {
      header: "รหัสการคืนเช็ค",
      key: "returned_check_code",
      width: "20%",
      render: (item) => (
        <span className="font-medium text-gray-900">
          {item.returned_check_code}
        </span>
      ),
    },
    {
      header: "คำนิยาม",
      key: "description",
      width: "35%",
      render: (item) => (
        <span className="text-sm text-gray-700">{item.description || "-"}</span>
      ),
    },
    {
      header: "หมายเหตุ",
      key: "remarks",
      width: "25%",
      render: (item) => (
        <span className="text-sm text-gray-500">{item.remarks || "-"}</span>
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
      width: "10%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEditWithScroll(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const getReturnedCheckReasonDisplayValue = (
    code: string | null | undefined,
  ) => {
    if (!code) return "";
    const reason = items.find(
      (item) => String(item.returned_check_code) === String(code),
    );
    return reason ? `${reason.returned_check_code} ` : code;
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รหัสการคืนเช็ค"
        subtitle="จัดการข้อมูลเหตุผลการคืนเช็ค"
        icon={FaReceipt}
      />

      <FormSection
        ref={formSectionRef}
        title={
          editingId !== null ? "แก้ไขรหัสการคืนเช็ค" : "เพิ่มรหัสการคืนเช็คใหม่"
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <LookupInput
            label="รหัสการคืนเช็ค"
            placeholder="เช่น BNC01, INSIG..."
            value={formData.returned_check_code}
            onChange={(value) => updateField("returned_check_code", value)}
            displayValue={getReturnedCheckReasonDisplayValue(
              formData.returned_check_code,
            )}
            onSelect={(item) => {
              const selected = item as unknown as BkReturnedCheckReason;
              setFormData({
                ...formData,
                returned_check_code: String(selected.returned_check_code ?? ""),
                description: String(selected.description ?? ""),
              });
            }}
            lookupColumns={returnedCheckReasonLookupColumns}
            lookupData={
              RETURNED_CHECK_REASON_LOOKUP_DATA.filter(
                (item) => item.is_active !== false,
              ) as unknown as Record<string, unknown>[]
            }
            lookupTitle="ค้นหารหัสการคืนเช็ค"
            required
          />

          <FormInput
            label="คำนิยาม"
            placeholder="เช่น เช็คเงินไม่พอ, เซ็นเต็ม..."
            value={formData.description}
            onChange={(value) => updateField("description", String(value))}
            required
          />
          <div>
            <FormInput
              label="หมายเหตุ"
              placeholder="รายละเอียดเพิ่มเติม..."
              value={formData.remarks || ""}
              onChange={(value) => updateField("remarks", String(value))}
            />
          </div>

          <div className="flex items-center mt-2">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable
        title="รายการรหัสการคืนเช็ค"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaReceipt}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        headerActions={
          <div className="w-80">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสการคืนเช็ค, คำนิยาม..."
            />
          </div>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: PAGE_SIZE_OPTIONS,
        }}
      />
    </div>
  );
};

export default ReturnedCheckReasonPage;
