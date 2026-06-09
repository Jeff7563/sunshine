import { FaRotateLeft } from "react-icons/fa6";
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
import type { ReturnTypeItem, ReturnTypeFormData } from "../types";
import type { ColumnDefinition } from '@/components';

const INITIAL_RETURN_TYPE_FORM: ReturnTypeFormData = {
  return_type_code: "",
  return_type_name: "",
  return_type_remarks: "",
  is_active: true,
};

const ReturnTypePage = () => {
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
  } = useSetupCrud<ReturnTypeItem, ReturnTypeFormData>({
    initialData: [],
    initialForm: INITIAL_RETURN_TYPE_FORM,
    searchFields: ["return_type_code", "return_type_name", "return_type_remarks"],
    idField: "return_type_id",
    toFormData: (item) => ({
      return_type_code: item.return_type_code,
      return_type_name: item.return_type_name,
      return_type_remarks: item.return_type_remarks ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      return_type_id: id,
      return_type_code: form.return_type_code,
      return_type_name: form.return_type_name,
      return_type_remarks: form.return_type_remarks,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.return_type_code) return "กรุณาระบุรหัสประเภทการคืน";
      if (!form.return_type_name) return "กรุณาระบุชื่อประเภทการคืน";
      return null;
    },
    deleteConfirmText: "คุณต้องการลบข้อมูลนี้หรือไม่?",
    entityLabel: "ประเภทการคืน",
  });

  // TODO: Replace with actual API hook when available
  // const { data: returnTypes } = useReturnType();

  useEffect(() => {
    // Mock data - replace with actual API data when available
    const mockData: ReturnTypeItem[] = [];
    setItems(mockData);
  }, [setItems]);

  const columns: ColumnDefinition<ReturnTypeItem>[] = [
    {
      header: "รหัส",
      key: "return_type_code",
      width: "150px",
    },
    {
      header: "ชื่อประเภทการคืน",
      key: "return_type_name",
      width: "30%",
    },
    {
      header: "หมายเหตุ",
      key: "return_type_remarks",
      render: (item) => item.return_type_remarks || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "150px",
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
          onDelete={() => handleDelete(item.return_type_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประเภทการคืน"
        subtitle="จัดการข้อมูลประเภทการคืนสินค้า"
        icon={FaRotateLeft}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <div>
              <InputField
                label="รหัสประเภทการคืน"
                placeholder="เช่น RT001"
                required
                value={formData.return_type_code}
                onChange={(e) => updateField("return_type_code", e.target.value)}
              />
            </div>

            <div>
              <InputField
                label="ชื่อประเภทการคืน"
                placeholder="เช่น คืนสินค้าเสียหาย"
                required
                value={formData.return_type_name}
                onChange={(e) => updateField("return_type_name", e.target.value)}
              />
            </div>

            <div>
              <InputField
                label="หมายเหตุ"
                placeholder="ใส่ข้อมูลเพิ่มเติม..."
                value={formData.return_type_remarks}
                onChange={(e) => updateField("return_type_remarks", e.target.value)}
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

      <DashboardMainTable<ReturnTypeItem>
        title="รายการข้อมูลประเภทการคืนทั้งหมด"
        subtitle="ประเภทการคืน"
        icon={FaRotateLeft}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อประเภทการคืน, หมายเหตุ..."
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

export default ReturnTypePage;