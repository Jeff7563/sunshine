import { TbCategory } from "react-icons/tb";
import { FaWarehouse } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from '@/components';
import type { ColumnDefinition } from '@/components';

import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";

import type { WarehouseTypeRecord } from "@/regionAPI/st/st_warehouse_types/types";
import { useWarehouseTypePage } from "@/regionAPI/st/st_warehouse_types/useWarehouseTypePage";

const WarehouseTypeSetup = () => {
  const {
    editingId,
    formData,
    updateField,
    searchTerm,
    setSearchTerm,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
  } = useWarehouseTypePage();

  const columns: ColumnDefinition<WarehouseTypeRecord>[] = [
    { header: "รหัสประเภท", key: "type_code", width: "20%" },
    { header: "ชื่อประเภทคลัง", key: "type_name", width: "45%" },
    {
      header: "สถานะ",
      align: "center",
      width: "120px",
      render: (item) => (
        <span className={item.is_active ? "text-green-600" : "text-red-600"}>
          {item.is_active ? "เปิด" : "ปิด"}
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
          onDelete={() => { if (item.st_warehouses_id != null) handleDelete(item.st_warehouses_id); }}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ตั้งค่าประเภทคลัง"
        subtitle="จัดการประเภทของคลังสินค้า"
        icon={FaWarehouse}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขประเภทคลัง" : "เพิ่มประเภทคลังใหม่"}
        icon={TbCategory}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="รหัสประเภท"
            placeholder="เช่น sale"
            required
            value={formData.type_code}
            onChange={(v) => updateField("type_code", v as string)}
          />
          <FormInput
            label="ชื่อประเภทคลัง"
            placeholder="เช่น คลังขาย"
            required
            value={formData.type_name}
            onChange={(v) => updateField("type_name", v as string)}
          />
        </div>
        <div className="mt-4">
          <IsActive
            value={formData.is_active}
            onChange={(v: boolean) => updateField("is_active", v)}
          />
        </div>
        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable<WarehouseTypeRecord>
        title="รายการประเภทคลัง"
        subtitle="ข้อมูลประเภทคลังทั้งหมด"
        icon={FaWarehouse}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาด้วยรหัส, ชื่อ..."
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

export default WarehouseTypeSetup;
