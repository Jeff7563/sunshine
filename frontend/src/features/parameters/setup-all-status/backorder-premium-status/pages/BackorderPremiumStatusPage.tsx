import { FaGift } from "react-icons/fa6";
import { useEffect } from "react";
import InputField from "@/components/forms/InputField";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from '@/components';
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import type { PendingFreebieStatusItem, PendingFreebieStatusFormData } from "../types";
import type { ColumnDefinition } from '@/components';

const INITIAL_PENDING_FREEBIE_STATUS_FORM: PendingFreebieStatusFormData = {
  pending_freebie_status_code: "",
  pending_freebie_status_name: "",
  pending_freebie_status_remarks: "",
  is_active: true,
};

const BackorderPremiumStatusPage = () => {
  const {
    editingId,
    showForm,
    setShowForm,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    setItems,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<PendingFreebieStatusItem, PendingFreebieStatusFormData>({
    initialData: [],
    initialForm: INITIAL_PENDING_FREEBIE_STATUS_FORM,
    searchFields: ["pending_freebie_status_code", "pending_freebie_status_name", "pending_freebie_status_remarks"],
    idField: "pending_freebie_status_id",
    toFormData: (item) => ({
      pending_freebie_status_code: item.pending_freebie_status_code,
      pending_freebie_status_name: item.pending_freebie_status_name,
      pending_freebie_status_remarks: item.pending_freebie_status_remarks ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      pending_freebie_status_id: id,
      pending_freebie_status_code: form.pending_freebie_status_code,
      pending_freebie_status_name: form.pending_freebie_status_name,
      pending_freebie_status_remarks: form.pending_freebie_status_remarks,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.pending_freebie_status_code) return "กรุณาระบุรหัสสถานะ";
      if (!form.pending_freebie_status_name) return "กรุณาระบุชื่อสถานะ";
      return null;
    },
    deleteConfirmText: "คุณต้องการลบข้อมูลสถานะนี้หรือไม่?",
    entityLabel: "สถานะของแถม",
  });

  // Mock data for development
  useEffect(() => {
    const mockData: PendingFreebieStatusItem[] = [
      {
        id: 1,
        pending_freebie_status_id: 1,
        pending_freebie_status_code: "PENDING",
        pending_freebie_status_name: "รอตรวจสอบ",
        pending_freebie_status_remarks: "รอการตรวจสอบสถานะของแถม",
        is_active: true,
      },
      {
        id: 2,
        pending_freebie_status_id: 2,
        pending_freebie_status_code: "PROCESSING",
        pending_freebie_status_name: "กำลังดำเนินการ",
        pending_freebie_status_remarks: "อยู่ระหว่างการจัดเตรียมของแถม",
        is_active: true,
      },
      {
        id: 3,
        pending_freebie_status_id: 3,
        pending_freebie_status_code: "READY",
        pending_freebie_status_name: "พร้อมรับของแถม",
        pending_freebie_status_remarks: "ของแถมพร้อมให้รับแล้ว",
        is_active: true,
      },
      {
        id: 4,
        pending_freebie_status_id: 4,
        pending_freebie_status_code: "COMPLETED",
        pending_freebie_status_name: "รับของแถมแล้ว",
        pending_freebie_status_remarks: "ลูกค้าได้รับของแถมเรียบร้อยแล้ว",
        is_active: true,
      },
      {
        id: 5,
        pending_freebie_status_id: 5,
        pending_freebie_status_code: "CANCELLED",
        pending_freebie_status_name: "ยกเลิก",
        pending_freebie_status_remarks: "ยกเลิกการรับของแถม",
        is_active: false,
      },
    ];
    setItems(mockData);
  }, [setItems]);

  const columns: ColumnDefinition<PendingFreebieStatusItem>[] = [
    {
      header: "รหัสสถานะ",
      key: "pending_freebie_status_code",
      width: "150px",
    },
    {
      header: "ชื่อสถานะ",
      key: "pending_freebie_status_name",
    },
    {
      header: "หมายเหตุ",
      key: "pending_freebie_status_remarks",
      render: (item) => item.pending_freebie_status_remarks || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "120px",
      render: (item) => (
        <span
          className={
            (item.is_active ?? item.isActive !== false)
              ? "text-green-600"
              : "text-red-600"
          }
        >
          {(item.is_active ?? item.isActive !== false) ? "ใช้งาน" : "ไม่ใช้งาน"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "120px",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.pending_freebie_status_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สถานะของแถมที่ค้างจ่าย"
        subtitle="จัดการข้อมูลสถานะของแถมที่ค้างจ่าย"
        icon={FaGift}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <InputField
              label="รหัสสถานะ"
              placeholder="เช่น PENDING, READY"
              required
              value={formData.pending_freebie_status_code}
              onChange={(e) => updateField("pending_freebie_status_code", e.target.value)}
            />

            <InputField
              label="ชื่อสถานะ"
              placeholder="เช่น รอตรวจสอบ"
              required
              value={formData.pending_freebie_status_name}
              onChange={(e) => updateField("pending_freebie_status_name", e.target.value)}
            />

            <InputField
              label="หมายเหตุ"
              placeholder="ใส่ข้อมูลเพิ่มเติม..."
              value={formData.pending_freebie_status_remarks}
              onChange={(e) => updateField("pending_freebie_status_remarks", e.target.value)}
            />

            <div className="flex items-center h-[42px]">
              <IsActive
                value={formData.is_active}
                onChange={(v) => updateField("is_active", v)}
              />
            </div>
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      <DashboardMainTable<PendingFreebieStatusItem>
        title="รายการข้อมูลสถานะของแถมทั้งหมด"
        subtitle="สถานะของแถม"
        icon={FaGift}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อสถานะ, หมายเหตุ..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default BackorderPremiumStatusPage;
