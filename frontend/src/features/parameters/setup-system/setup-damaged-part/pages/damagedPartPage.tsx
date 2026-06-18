import { FaBoxOpen } from "react-icons/fa6";
import SegmentedControl from "@/components/forms/SegmentedControl";
import InputField from "@/components/forms/InputField";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import type {
  DamagedPartItem,
  DamagedPartFormData,
  ItemCategoryType,
} from "../types";

// ─── Initial Form Data ─────────────────────────────────────────────────────

const DAMAGED_PART_INITIAL_FORM: DamagedPartFormData = {
  item_category: "vehicle",
  code: "",
  name: "",
  remarks: "",
  is_active: true,
};

// ─── Mock Data (Replace with API) ───────────────────────────────────────────

const initialData: DamagedPartItem[] = [
  {
    damaged_part_id: 1,
    item_category: "vehicle",
    code: "V-DAM-001",
    name: "รอยขนข้างถัง",
    remarks: "รอยขนขนาดเล็ก",
    is_active: true,
  },
  {
    damaged_part_id: 2,
    item_category: "spare_part",
    code: "SP-DAM-001",
    name: "กระจกหักซ้าย",
    remarks: "กระจกมองข้างหัก",
    is_active: true,
  },
  {
    damaged_part_id: 3,
    item_category: "freebie",
    code: "FB-DAM-001",
    name: "แพ็คเกจหายไป",
    remarks: "อุปกรณ์แถมไม่ครบ",
    is_active: false,
  },
];

// ─── Helper Functions ───────────────────────────────────────────────────────

const getItemCategoryDisplay = (category: ItemCategoryType) => {
  switch (category) {
    case "vehicle":
      return "รถยนต์";
    case "spare_part":
      return "อะไหล่";
    case "freebie":
      return "ของแถม";
    default:
      return "-";
  }
};

const getItemCategoryOptions = () => [
  { label: "รถยนต์", value: "vehicle" as ItemCategoryType },
  { label: "อะไหล่", value: "spare_part" as ItemCategoryType },
  { label: "ของแถม", value: "freebie" as ItemCategoryType },
];

// ─── Component ───────────────────────────────────────────────────────────────

const damagedPartPage = () => {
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
    resetForm,
  } = useSetupCrud<DamagedPartItem, DamagedPartFormData>({
    initialData,
    initialForm: DAMAGED_PART_INITIAL_FORM,
    idField: "damaged_part_id",
    searchFields: ["code", "name", "remarks", "item_category"],
    toFormData: (item) => ({
      item_category: item.item_category,
      code: item.code,
      name: item.name,
      remarks: item.remarks ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      damaged_part_id: id,
      item_category: form.item_category,
      code: form.code,
      name: form.name,
      remarks: form.remarks,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.code?.trim()) return "กรุณากรอกรหัส";
      if (!form.name?.trim()) return "กรุณากรอกชื่อ";
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบข้อมูลสภาพสินค้านี้?",
    entityLabel: "ข้อมูลสภาพสินค้า",
  });

  const columns = [
    {
      header: "รหัส",
      key: "damaged_part_id",
      width: "10%",
    },
    {
      header: "ประเภทสินค้า",
      key: "item_category",
      width: "15%",
      render: (item: DamagedPartItem) =>
        getItemCategoryDisplay(item.item_category),
    },
    {
      header: "รหัสสภาพสินค้า",
      key: "code",
      width: "20%",
    },
    {
      header: "ชื่อสภาพสินค้า",
      key: "name",
      width: "25%",
    },
    {
      header: "หมายเหตุ",
      key: "remarks",
      width: "15%",
      render: (item: DamagedPartItem) => item.remarks || "-",
    },
    {
      header: "สถานะ",
      align: "center" as const,
      width: "10%",
      render: (item: DamagedPartItem) => (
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
      align: "center" as const,
      width: "80px",
      render: (item: DamagedPartItem) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.damaged_part_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ตั้งค่าสภาพสินค้าเสียหาย/เสื่อมสภาพ"
        subtitle="จัดการข้อมูลสภาพสินค้าเสียหาย/เสื่อมสภาพสำหรับใช้ในระบบ"
        icon={FaBoxOpen}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="max-w-md">
            <SegmentedControl
              label="ประเภทสินค้า"
              options={getItemCategoryOptions()}
              value={formData.item_category}
              onChange={(value) =>
                updateField("item_category", value as ItemCategoryType)
              }
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
            <InputField
              label="รหัสสภาพสินค้า"
              placeholder="เช่น V-DAM-001, SP-DAM-001"
              value={formData.code}
              onChange={(e) => updateField("code", e.target.value)}
              required
            />

            <InputField
              label="ชื่อสภาพสินค้า"
              placeholder="เช่น รอยขนข้างถัง, กระจกหัก"
              value={formData.name}
              onChange={(e) => updateField("name", e.target.value)}
              required
            />

            <InputField
              label="หมายเหตุ"
              placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)"
              value={formData.remarks}
              onChange={(e) => updateField("remarks", e.target.value)}
            />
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
           formData={formData}/>
        </FormSection>
      )}

      <DashboardMainTable<DamagedPartItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ตั้งค่าสภาพสินค้าเสียหาย/เสื่อมสภาพ"
        icon={FaBoxOpen}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อสภาพสินค้า..."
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

export default damagedPartPage;
