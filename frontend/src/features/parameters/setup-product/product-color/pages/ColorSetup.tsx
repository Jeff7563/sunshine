import { FaPalette } from "react-icons/fa6";
import FormSection from "../../shared/components/FormSection";
import FormInput from "../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import type { ColorItem, ColorFormData } from "../types";
import { COLOR_MOCK_DATA, COLOR_INITIAL_FORM } from "../mocks/color.mocks";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import { TbEdit, TbTrash } from "react-icons/tb";
import SearchFilter from "../../../shared/components/SearchFilter";

const ColorSetup = () => {
  const {
    editingId,
    showForm,
    setShowForm,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    setItems,
    resetForm,
  } = useSetupCrud<ColorItem, ColorFormData>({
    initialData: COLOR_MOCK_DATA,
    initialForm: COLOR_INITIAL_FORM,
    searchFields: ["color_id", "color_name", "remark"],
    toFormData: (item) => ({
      id: item.id,
      color_name: item.color_name,
      remark: item.remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      color_id: id,
      color_name: form.color_name,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.color_name ? "กรุณากรอกชื่อสี" : null),
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบสีนี้?",
    entityLabel: "สีสินค้า",
  });
  

  const columns: ColumnDefinition<ColorItem>[] = [
    {
      header: "Color ID",
      key: "color_id",
      width: "25%",
    },
    {
      header: "ชื่อสี",
      key: "color_name",
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      render: (item) => item.remark || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "150px",
      render: (item) => (
        <IsActive
          value={item.isActive !== false}
          onChange={(v) => {
            setItems((prev: ColorItem[]) =>
              prev.map((it) =>
                it.id === item.id ? { ...it, is_active: v, isActive: v } : it,
              ),
            );
          }}
        />
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "120px",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => handleEdit(item)}
            className="p-2 rounded-lg text-orange-500 hover:bg-orange-50 hover:text-orange-600 transition-colors"
            title="แก้ไข"
          >
            <TbEdit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(item.id)}
            className="p-2 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
            title="ลบ"
          >
            <TbTrash className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สีสินค้า"
        subtitle="จัดการข้อมูลสีสินค้าที่ใช้ในระบบ"
        icon={FaPalette}
      />

      {!showForm && editingId === null && (
        <SetupAddButton onClick={() => setShowForm(true)} />
      )}

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="ชื่อสี"
              placeholder="เช่น สีแดง"
              required
              value={formData.color_name}
              onChange={(v) => updateField("color_name", v as string)}
            />
            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับสีนี้..."
                value={formData.remark}
                type="textarea"
                rows={2}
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
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      <DashboardMainTable<ColorItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="สีสินค้า"
        icon={FaPalette}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา Color ID, ชื่อสี, หมายเหตุ..."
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

export default ColorSetup;
