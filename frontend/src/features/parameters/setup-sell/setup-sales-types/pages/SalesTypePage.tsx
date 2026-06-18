import { FaMoneyCheckDollar } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import { useEffect, useState } from "react";
import { DashboardMainTable } from "@/components";
import { useSetupCrud } from "../../../setup-product/shared/hooks/useSetupCrud";
import { useSlTypesSell } from "@/regionAPI/sl/sl_types_sell";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "../../../setup-product/shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import type { SalesTypeItem, SalesTypeFormData } from "../types";
import type { ColumnDefinition } from "@/components";

const SALES_TYPE_INITIAL_FORM: SalesTypeFormData = {
  sales_type_code: "",
  sales_type_name: "",
  remark: "",
  is_active: true,
};

const SalesTypePage = () => {
  const [showForm, setShowForm] = useState(false);

  const {
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    setItems,
  } = useSetupCrud<SalesTypeItem, SalesTypeFormData>({
    initialData: [],
    initialForm: SALES_TYPE_INITIAL_FORM,
    idField: "sales_type_id",
    searchFields: [
      "sales_type_id",
      "sales_type_code",
      "sales_type_name",
      "remark",
    ],
    toFormData: (item) => ({
      sales_type_code: item.sales_type_code,
      sales_type_name: item.sales_type_name,
      remark: item.remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      sales_type_id: id,
      sales_type_code: form.sales_type_code,
      sales_type_name: form.sales_type_name,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.sales_type_code || !form.sales_type_name) {
        return "กรุณากรอกรหัสประเภทการขายและชื่อประเภทการขาย";
      }
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบประเภทการขายนี้?",
    entityLabel: "ประเภทการขาย",
    onSave: async (form, id) => {
      const payload = {
        name: form.sales_type_name,
        code: form.sales_type_code,
        remark: form.remark,
        is_active: form.is_active,
      };
      if (id !== null) {
        await updateData(id, payload);
      } else {
        await createData(payload);
      }
      setShowForm(false);
    },
    onDelete: async (id) => {
      await deleteData(id);
    },
  });

  const { data, loading, createData, updateData, deleteData } = useSlTypesSell();

  // Sync data from API into useSetupCrud
  useEffect(() => {
    if (data) {
      setItems(
        data.map((d) => ({
          sales_type_id: d.id,
          sales_type_code: d.code || "",
          sales_type_name: d.name,
          remark: d.remark,
          is_active: d.is_active,
          isActive: d.is_active,
        }))
      );
    }
  }, [data, setItems]);

  const columns: ColumnDefinition<SalesTypeItem>[] = [
    {
      header: "ID",
      key: "sales_type_id",
      width: "10%",
    },
    {
      header: "รหัสประเภทการขาย",
      key: "sales_type_code",
      width: "20%",
    },
    {
      header: "ชื่อประเภทการขาย",
      key: "sales_type_name",
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      render: (item) => item.remark || "-",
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
      width: "120px",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => {
              handleEdit(item);
              setShowForm(true);
            }}
            onDelete={() => handleDelete(item.sales_type_id)}
          />
        </div>
      ),
    },
  ];

  const handleCancelForm = () => {
    resetForm();
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="Setup ประเภทการขาย"
        icon={FaMoneyCheckDollar}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="รหัสประเภทการขาย"
              placeholder="เช่น CASH, CREDIT"
              value={formData.sales_type_code}
              onChange={(v) => updateField("sales_type_code", v as string)}
              required
            />

            <FormInput
              label="ชื่อประเภทการขาย"
              placeholder="เช่น ขายสด, ขายผ่อน"
              value={formData.sales_type_name}
              onChange={(v) => updateField("sales_type_name", v as string)}
              required
            />

            <div>
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับประเภทการขายนี้..."
                value={formData.remark}
                onChange={(v) => updateField("remark", v as string)}
              />
            </div>
          </div>

          <div className="mt-4">
            <IsActive
              value={formData.is_active}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={handleCancelForm}
            onSubmit={handleSubmit}
            formData={formData}/>
        </FormSection>
      )}

      <DashboardMainTable<any>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="Setup ประเภทการขาย"
        icon={FaMoneyCheckDollar}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา รหัส, ชื่อประเภทการขาย..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: 10,
          onPageChange: (page) => pagination.setCurrentPage(page),
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default SalesTypePage;
