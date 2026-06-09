import { FaReceipt } from "react-icons/fa6";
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
import type { SalesStatusItem, SalesStatusFormData } from "../types";
import type { ColumnDefinition } from '@/components';

const INITIAL_SALES_STATUS_FORM: SalesStatusFormData = {
  sales_status_code: "",
  sales_status_name: "",
  sales_status_remarks: "",
  is_active: true,
};

const NewSalesStatusPage = () => {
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
  } = useSetupCrud<SalesStatusItem, SalesStatusFormData>({
    initialData: [],
    initialForm: INITIAL_SALES_STATUS_FORM,
    searchFields: ["sales_status_code", "sales_status_name", "sales_status_remarks"],
    idField: "sales_status_id",
    toFormData: (item) => ({
      sales_status_code: item.sales_status_code,
      sales_status_name: item.sales_status_name,
      sales_status_remarks: item.sales_status_remarks ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      sales_status_id: id,
      sales_status_code: form.sales_status_code,
      sales_status_name: form.sales_status_name,
      sales_status_remarks: form.sales_status_remarks,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.sales_status_code) return "กรุณาระบุรหัสสถานะ";
      if (!form.sales_status_name) return "กรุณาระบุชื่อสถานะ";
      return null;
    },
    deleteConfirmText: "คุณต้องการลบข้อมูลสถานะนี้หรือไม่?",
    entityLabel: "สถานะ",
  });

  // Mock data for development
  useEffect(() => {
    const mockData: SalesStatusItem[] = [
      {
        id: 1,
        sales_status_id: 1,
        sales_status_code: "DRAFT",
        sales_status_name: "ฉบับร่าง",
        sales_status_remarks: "บันทึกเบื้องต้น ยังไม่ยืนยัน",
        is_active: true,
      },
      {
        id: 2,
        sales_status_id: 2,
        sales_status_code: "CONFIRMED",
        sales_status_name: "ยืนยันแล้ว",
        sales_status_remarks: "ยืนยันการขายเรียบร้อย",
        is_active: true,
      },
      {
        id: 3,
        sales_status_id: 3,
        sales_status_code: "PROCESSING",
        sales_status_name: "ดำเนินการ",
        sales_status_remarks: "อยู่ระหว่างดำเนินการ",
        is_active: true,
      },
      {
        id: 4,
        sales_status_id: 4,
        sales_status_code: "COMPLETED",
        sales_status_name: "เสร็จสมบูรณ์",
        sales_status_remarks: "ดำเนินการเสร็จสิ้น",
        is_active: true,
      },
      {
        id: 5,
        sales_status_id: 5,
        sales_status_code: "CANCELLED",
        sales_status_name: "ยกเลิก",
        sales_status_remarks: "ยกเลิกการขาย",
        is_active: false,
      },
    ];
    setItems(mockData);
  }, [setItems]);

  const columns: ColumnDefinition<SalesStatusItem>[] = [
    {
      header: "รหัสสถานะ",
      key: "sales_status_code",
      width: "150px",
    },
    {
      header: "ชื่อสถานะ",
      key: "sales_status_name",
    },
    {
      header: "หมายเหตุ",
      key: "sales_status_remarks",
      render: (item) => item.sales_status_remarks || "-",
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
          onDelete={() => handleDelete(item.sales_status_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สถานะบันทึกการขาย"
        subtitle="จัดการข้อมูลสถานะบันทึกการขาย"
        icon={FaReceipt}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <InputField
              label="รหัสสถานะ"
              placeholder="เช่น DRAFT, CONFIRMED"
              required
              value={formData.sales_status_code}
              onChange={(e) => updateField("sales_status_code", e.target.value)}
            />

            <InputField
              label="ชื่อสถานะ"
              placeholder="เช่น ฉบับร่าง"
              required
              value={formData.sales_status_name}
              onChange={(e) => updateField("sales_status_name", e.target.value)}
            />

            <InputField
              label="หมายเหตุ"
              placeholder="ใส่ข้อมูลเพิ่มเติม..."
              value={formData.sales_status_remarks}
              onChange={(e) => updateField("sales_status_remarks", e.target.value)}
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

      <DashboardMainTable<SalesStatusItem>
        title="รายการข้อมูลสถานะบันทึกการขายทั้งหมด"
        subtitle="สถานะบันทึกการขาย"
        icon={FaReceipt}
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

export default NewSalesStatusPage;
