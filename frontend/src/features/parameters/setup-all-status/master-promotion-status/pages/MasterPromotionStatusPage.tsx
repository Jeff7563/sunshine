import { FaBullhorn } from "react-icons/fa6";
import { useEffect } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from '@/components';
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import type { MasterPromotionStatusItem, MasterPromotionStatusFormData } from "../types";
import type { ColumnDefinition } from '@/components';

const INITIAL_MASTER_PROMOTION_STATUS_FORM: MasterPromotionStatusFormData = {
  master_promotion_status_code: "",
  master_promotion_status_name: "",
  master_promotion_status_remarks: "",
  is_active: true,
};

const MasterPromotionStatusPage = () => {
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
  } = useSetupCrud<MasterPromotionStatusItem, MasterPromotionStatusFormData>({
    initialData: [],
    initialForm: INITIAL_MASTER_PROMOTION_STATUS_FORM,
    searchFields: ["master_promotion_status_code", "master_promotion_status_name", "master_promotion_status_remarks"],
    idField: "master_promotion_status_id",
    toFormData: (item) => ({
      master_promotion_status_code: item.master_promotion_status_code,
      master_promotion_status_name: item.master_promotion_status_name,
      master_promotion_status_remarks: item.master_promotion_status_remarks ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      master_promotion_status_id: id,
      master_promotion_status_code: form.master_promotion_status_code,
      master_promotion_status_name: form.master_promotion_status_name,
      master_promotion_status_remarks: form.master_promotion_status_remarks,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.master_promotion_status_code) return "กรุณาระบุรหัสสถานะโปรโมชัน";
      if (!form.master_promotion_status_name) return "กรุณาระบุชื่อสถานะโปรโมชัน";
      return null;
    },
    deleteConfirmText: "คุณต้องการลบข้อมูลสถานะโปรโมชันนี้หรือไม่?",
    entityLabel: "สถานะโปรโมชันกลาง",
  });

  // Mock data for development
  useEffect(() => {
    const mockData: MasterPromotionStatusItem[] = [
      {
        id: 1,
        master_promotion_status_id: 1,
        master_promotion_status_code: "ACTIVE",
        master_promotion_status_name: "ใช้งานได้",
        master_promotion_status_remarks: "โปรโมชั่นที่สามารถใช้งานได้ทันที",
        is_active: true,
      },
      {
        id: 2,
        master_promotion_status_id: 2,
        master_promotion_status_code: "INACTIVE",
        master_promotion_status_name: "ไม่ใช้งาน",
        master_promotion_status_remarks: "โปรโมชั่นที่ไม่ได้ใช้งานแล้ว",
        is_active: false,
      },
      {
        id: 3,
        master_promotion_status_id: 3,
        master_promotion_status_code: "PENDING",
        master_promotion_status_name: "รอเริ่ม",
        master_promotion_status_remarks: "โปรโมชั่นที่ยังไม่เริ่มใช้งาน",
        is_active: true,
      },
      {
        id: 4,
        master_promotion_status_id: 4,
        master_promotion_status_code: "EXPIRED",
        master_promotion_status_name: "หมดอายุ",
        master_promotion_status_remarks: "โปรโมชั่นที่หมดอายุแล้ว",
        is_active: false,
      },
    ];
    setItems(mockData);
  }, [setItems]);

  const columns: ColumnDefinition<MasterPromotionStatusItem>[] = [
    {
      header: "รหัสสถานะ",
      key: "master_promotion_status_code",
      width: "150px",
    },
    {
      header: "ชื่อสถานะ",
      key: "master_promotion_status_name",
    },
    {
      header: "หมายเหตุ",
      key: "master_promotion_status_remarks",
      render: (item) => item.master_promotion_status_remarks || "-",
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
          onDelete={() => handleDelete(item.master_promotion_status_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สถานะโปรโมชันกลาง"
        subtitle="จัดการข้อมูลสถานะโปรโมชันกลางทั้งหมด"
        icon={FaBullhorn}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <div>
              <FormInput
                label="รหัสสถานะ"
                placeholder="เช่น ACTIVE, PENDING"
                required
                value={formData.master_promotion_status_code}
                onChange={(v) => updateField("master_promotion_status_code", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="ชื่อสถานะ"
                placeholder="เช่น ใช้งานได้"
                required
                value={formData.master_promotion_status_name}
                onChange={(v) => updateField("master_promotion_status_name", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="หมายเหตุ"
                placeholder="ใส่ข้อมูลเพิ่มเติม..."
                value={formData.master_promotion_status_remarks}
                onChange={(v) => updateField("master_promotion_status_remarks", v as string)}
              />
            </div>

            <div className="flex items-center h-11">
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

      <DashboardMainTable<MasterPromotionStatusItem>
        title="รายการข้อมูลสถานะโปรโมชันกลางทั้งหมด"
        subtitle="สถานะโปรโมชันกลาง"
        icon={FaBullhorn}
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

export default MasterPromotionStatusPage;
