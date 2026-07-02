import { FaPercent } from "react-icons/fa6";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from "@/components";
import type { VatConfigRecord } from "@/regionAPI/vat/vat_config/types";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import SearchFilter from "@/components/setup/SearchFilter";
import { useVatConfigPage } from '@/regionAPI/vat/vat_config/useVatConfigPage';

const VatPage = () => {
  const {
    editingId,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    resetForm,
    searchTerm,
    setSearchTerm,
  } = useVatConfigPage();

  const columns = [
    {
      header: "VAT ID",
      key: "id",
      width: "20%",
    },
    {
      header: "อัตราภาษีมูลค่าเพิ่ม (%)",
      key: "rate",
      render: (item: VatConfigRecord) => `${item.rate}%`,
    },
    {
      header: "สถานะ",
      align: "center" as const,
      width: "20%",
      render: (item: VatConfigRecord) => (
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
      width: "120px",
      render: (item: VatConfigRecord) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons onEdit={() => handleEdit(item)} />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="อัตราภาษีมูลค่าเพิ่ม"
        icon={FaPercent}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="อัตราภาษีมูลค่าเพิ่ม (%)"
            placeholder="เช่น 7"
            value={String(formData.rate ?? "")}
            onChange={(v) => updateField("rate", Number(v))}
            type="number"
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
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable<any>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="อัตราภาษีมูลค่าเพิ่ม"
        icon={FaPercent}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหา vat_id, อัตราภาษี..."
          />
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

export default VatPage;
