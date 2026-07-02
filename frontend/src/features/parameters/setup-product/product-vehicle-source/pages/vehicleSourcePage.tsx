import { FaCar } from "react-icons/fa6";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import { DashboardMainTable } from "@/components";
import { useVehicleSourcePage } from '@/regionAPI/pd/pd_product_vehicle_source/useVehicleSourcePage';
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import SearchFilter from "@/components/setup/SearchFilter";
import IsActive from "@/components/setup/IsActive";
import type { VehicleSourceItem } from '@/regionAPI/pd/pd_product_vehicle_source/uiTypes';
import type { ColumnDefinition } from "@/components";

interface VehicleSourcePageProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const VehicleSourcePage = ({ hideTable = false, hideForm = false }: VehicleSourcePageProps) => {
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
    loading,
  } = useVehicleSourcePage();

  const columns: ColumnDefinition<VehicleSourceItem>[] = [
    {
      header: "ID",
      key: "source_id",
      width: "12%",
    },
    {
      header: "รหัส",
      key: "source_code",
      width: "20%",
    },
    {
      header: "ชื่อที่มา",
      key: "source_name",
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
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.source_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ประเภทที่มาของรถ"
        icon={FaCar}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="รหัส"
              placeholder="เช่น IN, DOM"
              value={formData.source_code}
              onChange={(v) => updateField("source_code", v as string)}
              required
            />

            <FormInput
              label="ชื่อที่มา"
              placeholder="เช่น ซื้อในประเทศ, นำเข้า"
              value={formData.source_name}
              onChange={(v) => updateField("source_name", v as string)}
              required
            />

            <div className="mt-8">
              <IsActive
                value={formData.is_active ?? true}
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
      )}

      {!hideTable && (
        <DashboardMainTable<any>
          title="รายการข้อมูลที่บันทึกแล้ว"
          subtitle="ประเภทที่มาของรถ"
          icon={FaCar}
          columns={columns}
          data={pagination.pagedItems}
          loading={loading}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหารหัส, ชื่อที่มา..."
              />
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
      )}
    </div>
  );
};

export default VehicleSourcePage;
