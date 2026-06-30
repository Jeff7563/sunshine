import { useEffect } from "react";
import { FaCar } from "react-icons/fa6";
import { usePdVehicleSource } from "@/regionAPI";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { DashboardMainTable } from "@/components";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import IsActive from "@/features/parameters/shared/components/IsActive";
import type { VehicleSourceItem, VehicleSourceFormData } from "../types";
import type { ColumnDefinition } from "@/components";

const VEHICLE_SOURCE_INITIAL_FORM: VehicleSourceFormData = {
  source_code: "",
  source_name: "",
  is_active: true,
};

interface VehicleSourcePageProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const VehicleSourcePage = ({ hideTable = false, hideForm = false }: VehicleSourcePageProps) => {
  // เชื่อม backend จริง: pd_product_vehicle_source (แหล่งที่มาของรถ)
  const { data, create, update, remove } = usePdVehicleSource();

  const {
    editingId,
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
  } = useSetupCrud<VehicleSourceItem, VehicleSourceFormData>({
    initialData: [],
    initialForm: VEHICLE_SOURCE_INITIAL_FORM,
    idField: "source_id",
    searchFields: ["source_id", "source_code", "source_name"],
    toFormData: (item) => ({
      source_code: item.source_code,
      source_name: item.source_name,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      source_id: id,
      source_code: form.source_code,
      source_name: form.source_name,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.source_code || !form.source_name)
        return "กรุณากรอกรหัสและชื่อที่มาของรถ";
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบประเภทที่มาของรถนี้?",
    entityLabel: "ประเภทที่มาของรถ",
    onSave: async (form, id) => {
      const payload = {
        code: form.source_code,
        name: form.source_name,
        is_active: form.is_active,
      };
      if (id) {
        await update(id, payload);
      } else {
        await create(payload);
      }
    },
    onDelete: async (id) => {
      await remove(id);
    },
  });

  // sync ข้อมูลจาก API → table ของ useSetupCrud
  useEffect(() => {
    setItems(
      data.map((row) => ({
        source_id: row.id,
        source_code: row.code,
        source_name: row.name,
        is_active: row.is_active,
        isActive: row.is_active,
      }))
    );
  }, [data, setItems]);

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
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหารหัส, ชื่อที่มา..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มที่มาของรถใหม่"
                />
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
      )}
    </div>
  );
};

export default VehicleSourcePage;
