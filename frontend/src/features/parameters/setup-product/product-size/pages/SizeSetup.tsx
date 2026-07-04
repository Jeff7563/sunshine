import { FaRulerCombined } from "react-icons/fa6";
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
  useProductSizePage,
  type SizeItem,
} from "@/regionAPI/pd/pd_product_size/useProductSizePage";

interface SizeSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const SizeSetup = ({ hideTable = false, hideForm = false }: SizeSetupProps) => {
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
  } = useProductSizePage();

  const columns: ColumnDefinition<SizeItem>[] = [
    {
      header: "Size ID",
      key: "size_id",
      width: "30%",
    },
    {
      header: "ขนาด (ซีซี)",
      key: "size_cc",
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
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ขนาดกระบอกสูบ (ซีซี)"
        subtitle="จัดการข้อมูลขนาดกระบอกสูบรถจักรยานยนต์"
        icon={FaRulerCombined}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={
            editingId !== null ? "แก้ไขขนาดกระบอกสูบ" : "เพิ่มขนาดกระบอกสูบใหม่"
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="ขนาด (ซีซี)"
              placeholder="เช่น 125"
              required
              value={formData.size_cc}
              onChange={(v) => updateField("size_cc", v as string)}
            />
            <div>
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
        <DashboardMainTable<SizeItem>
          title="รายการขนาดกระบอกสูบ"
          subtitle="ขนาดกระบอกสูบทั้งหมด (ซีซี)"
          icon={FaRulerCombined}
          columns={columns}
          data={pagination.pagedItems}
          loading={loading}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา Size ID, ขนาด (ซีซี), หมายเหตุ..."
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
      )}
    </div>
  );
};

export default SizeSetup;
