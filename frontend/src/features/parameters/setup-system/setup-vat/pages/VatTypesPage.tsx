import { useRef } from "react";
import { FaTags } from "react-icons/fa6";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from "@/components";
import type { VatTypesRecord } from "@/regionAPI/vat/vat_types";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import SearchFilter from "@/components/setup/SearchFilter";
import type { ColumnDefinition } from "@/components";
import { useVatTypesPage } from '@/regionAPI/vat/vat_types/useVatTypesPage';

const VatTypesPage = () => {
  const formSectionRef = useRef<HTMLDivElement>(null);

  const {
    editingId,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
    error,
    searchTerm,
    setSearchTerm,
  } = useVatTypesPage();

  const handleEditWithScroll = (item: VatTypesRecord) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const columns: ColumnDefinition<VatTypesRecord>[] = [
    {
      header: "รหัส",
      key: "code",
      width: "20%",
      render: (item) => item.code ?? "-",
    },
    {
      header: "ชื่อ",
      key: "name",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "15%",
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
            onEdit={() => handleEditWithScroll(item)}
            onDelete={() => handleDelete(item.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประเภท VAT"
        subtitle="จัดการข้อมูลประเภทภาษีมูลค่าเพิ่ม"
        icon={FaTags}
      />

      <FormSection
        ref={formSectionRef}
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
      >
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormInput
            label="รหัส"
            placeholder="ระบุรหัสประเภท VAT"
            value={formData.code}
            onChange={(v) => updateField("code", String(v))}
            required
          />

          <FormInput
            label="ชื่อ"
            placeholder="ระบุชื่อประเภท VAT"
            value={formData.name}
            onChange={(v) => updateField("name", String(v))}
            required
          />

          <div className="mt-4">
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
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable<VatTypesRecord>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ประเภท VAT"
        icon={FaTags}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหา รหัส, ชื่อ..."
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

export default VatTypesPage;
