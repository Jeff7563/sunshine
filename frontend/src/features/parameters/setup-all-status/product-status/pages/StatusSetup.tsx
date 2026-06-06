import { FaFlag } from "react-icons/fa6";
import { useEffect, useState } from "react";
import SearchFilter from "../../../shared/components/SearchFilter";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";

import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import type { StatusItem, StatusFormData } from "../types";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";
import FormSection from "../../../shared/components/FormSection";
import FormInput from "../../../shared/components/FormInput";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import { usePdProductStatus } from "@/regionAPI/pd";
import { Alert } from "../../../../../utils/sweetalert";
import { toApiPayload, toStatusItem } from "../types";
import SegmentedControl from "@/components/forms/SegmentedControl";

const INITIAL_STATUS_FORM: StatusFormData = {
  status_name: "",
  is_active: true,
};

const StatusSetup = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>("รถ");

  const CATEGORY_OPTIONS = [
    { label: "รถ", value: "รถ" },
    { label: "อะไหล่", value: "อะไหล่" },
    { label: "ของแถม", value: "ของแถม" },
  ];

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
    handleEdit,
    resetForm,
  } = useSetupCrud<StatusItem, StatusFormData>({
    initialData: [],
    initialForm: INITIAL_STATUS_FORM,
    idField: "status_id",
    searchFields: ["status_id", "status_name"],
    toFormData: (item) => ({
      status_name: item.status_name,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      status_id: id,
      status_name: form.status_name,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.status_name ? "กรุณากรอกชื่อสถานะ" : null),
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบสถานะนี้?",
    entityLabel: "สถานะสินค้า",
  });

  const {
    data: statusRows,
    createStatus,
    updateStatus,
    deleteStatus,
  } = usePdProductStatus();

  useEffect(() => {
    setItems(statusRows.map(toStatusItem));
  }, [statusRows, setItems]);

  const handleSubmit = async () => {
    if (!formData.status_name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อสถานะ");
      return;
    }

    try {
      if (editingId !== null) {
        await updateStatus(editingId, toApiPayload(formData));
        Alert.success("อัพเดตสำเร็จ", "สถานะสินค้าถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createStatus(toApiPayload(formData));
        Alert.success("บันทึกสำเร็จ", "สถานะสินค้าถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (error) {
      Alert.error(
        "เกิดข้อผิดพลาด",
        editingId !== null
          ? "ไม่สามารถอัพเดตสถานะสินค้าได้"
          : "ไม่สามารถบันทึกสถานะสินค้าได้",
      );
    }
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบสถานะสินค้านี้?",
      "ยืนยันการลบ",
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteStatus(id);
          Alert.success("ลบสำเร็จ", "สถานะสินค้าถูกลบเรียบร้อยแล้ว");
        } catch (error) {
          Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบสถานะสินค้าได้");
        }
      }
    });
  };

  const columns: ColumnDefinition<StatusItem>[] = [
    {
      header: "Status ID",
      key: "status_id",
      width: "25%",
    },
    {
      header: "ชื่อสถานะ",
      key: "status_name",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "150px",
      render: (item) => (
        <span
          className={
            item.isActive !== false ? "text-green-600" : "text-red-600"
          }
        >
          {item.isActive !== false ? "เปิด" : "ปิด"}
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
          onDelete={() => handleDelete(item.status_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สถานะสินค้า"
        subtitle="จัดการข้อมูลสถานะสินค้าที่ใช้ในระบบ"
        icon={FaFlag}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="mb-6 w-[500px]" >
            <SegmentedControl
              label="ประเภทสินค้า"
              options={CATEGORY_OPTIONS}
              value={selectedCategory}
              onChange={setSelectedCategory}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="ชื่อสถานะ"
              placeholder="เช่น พร้อมจำหน่าย"
              required
              value={formData.status_name}
              onChange={(v) => updateField("status_name", v as string)}
            />
            <div className="flex items-end">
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

      <DashboardMainTable<StatusItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="สถานะสินค้า"
        icon={FaFlag}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา status_id, ชื่อสถานะ..."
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

export default StatusSetup;
