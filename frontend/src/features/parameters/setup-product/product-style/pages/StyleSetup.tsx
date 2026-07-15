import { FaSwatchbook } from "react-icons/fa6";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import SearchFilter from "@/components/setup/SearchFilter";
import type { ColumnDefinition } from "@/components";
import {
  useProductStylePage,
  type StyleItem,
} from '@/regionAPI/pd/pd_product_design_style/controller';

interface StyleSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const StyleSetup = ({ hideTable = false, hideForm = false }: StyleSetupProps) => {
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
    brandOptions,
  } = useProductStylePage();

  const columns: ColumnDefinition<StyleItem>[] = [
    {
      header: "ID",
      key: "design_id",
      width: "20%",
    },
    {
      header: "ชื่อแบบสินค้า",
      key: "name",
    },
    {
      header: "ยี่ห้อ",
      key: "brand_name",
      render: (item) => item.brand_name || "-",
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
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ดีไซน์สไตล์"
        subtitle="จัดการข้อมูลดีไซน์สไตล์รถจักรยานยนต์"
        icon={FaSwatchbook}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขแบบสินค้า" : "เพิ่มแบบสินค้าใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="ยี่ห้อ"
              type="select"
              required
              value={formData.brand_id ?? ""}
              onChange={(v) =>
                updateField("brand_id", v === "" ? null : Number(v))
              }
              options={[
                { value: "", label: "-- เลือกยี่ห้อ --" },
                ...brandOptions.map((b) => ({ value: b.id, label: b.name })),
              ]}
            />
            <FormInput
              label="ชื่อแบบสินค้า"
              placeholder="เช่น สปอร์ต"
              required
              value={formData.name}
              onChange={(v) => updateField("name", v as string)}
            />
            <div className="">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุหมายเหตุหรือรายละเอียดเพิ่มเติม..."
                value={formData.remark}
                onChange={(v) => updateField("remark", v as string)}
              />
            </div>
            <div className="mt-9">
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
        <DashboardMainTable<StyleItem>
          title="รายการแบบสินค้า"
          subtitle="แบบสินค้าทั้งหมด"
          icon={FaSwatchbook}
          columns={columns}
          data={pagination.pagedItems}
          loading={loading}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา ID, ชื่อ, หมายเหตุ..."
              />
              </div>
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
      )}
    </div>
  );
};

export default StyleSetup;
