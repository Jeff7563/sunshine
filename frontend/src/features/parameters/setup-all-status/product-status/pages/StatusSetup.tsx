import { FaFlag } from "react-icons/fa6";
import SearchFilter from "@/components/setup/SearchFilter";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import type { StatusItem } from '@/regionAPI/pd/pd_product_status/uiTypes';
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";
import FormSection from "@/components/setup/FormSection";
import FormInput from "@/components/setup/FormInput";
import SegmentedControl from "@/components/forms/SegmentedControl";
import { useProductStatusPage } from '@/regionAPI/pd/pd_product_status/useProductStatusPage';

const CATEGORY_OPTIONS = [
  { label: "รถ", value: "รถ" },
  { label: "อะไหล่", value: "อะไหล่" },
  { label: "ของแถม", value: "ของแถม" },
];

const StatusSetup = () => {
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
    selectedCategory,
    setSelectedCategory,
  } = useProductStatusPage();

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

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
         formData={formData}/>
      </FormSection>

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
