import { useRef } from "react";
import { TbX, TbFlag } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable } from '@/components';
import type { CtmNationalityRecord } from "@/regionAPI/ctm/ctm_nationality/types";
import type { ColumnDefinition } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import { useNationalityPage } from "@/regionAPI/ctm/ctm_nationality/useNationalityPage";

const NationalityPage = () => {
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
  } = useNationalityPage();

  const handleEditWithScroll = (item: CtmNationalityRecord) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const columns: ColumnDefinition<CtmNationalityRecord>[] = [
    {
      header: "ลำดับ",
      key: "id",
      width: "10%",
      render: (_item, index) => index + 1,
    },
    {
      header: "รหัสสัญชาติ",
      key: "code",
      width: "20%",
    },
    {
      header: "ชื่อสัญชาติ",
      key: "name",
      width: "30%",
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
      width: "20%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEditWithScroll(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สัญชาติ"
        subtitle="จัดการข้อมูลสัญชาติที่ใช้ในระบบ"
        icon={TbFlag}
      />

      <FormSection
        ref={formSectionRef}
        id="form-section"
        title={
          editingId !== null ? "แก้ไขข้อมูลสัญชาติ" : "เพิ่มข้อมูลสัญชาติใหม่"
        }
        icon={TbFlag}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="รหัสสัญชาติ"
            placeholder="ระบุรหัสสัญชาติ"
            value={formData.code}
            onChange={(value) => updateField("code", String(value))}
            required
          />
          <FormInput
            label="ชื่อสัญชาติ"
            placeholder="ระบุชื่อสัญชาติ"
            value={formData.name}
            onChange={(value) => updateField("name", String(value))}
            required
          />
          <div className="flex items-center">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 bg-primary-500 text-primary-text px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            {editingId !== null ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
          </button>
          <button
            onClick={resetForm}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
          >
            <TbX className="w-4 h-4" />
            ยกเลิก
          </button>
        </div>
      </FormSection>

      <DashboardMainTable
        title="รายการข้อมูลสัญชาติ"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        error={error}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหาชื่อ หรือ รหัสสัญชาติ..."
          />
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50, 100],
        }}
      />
    </div>
  );
};

export default NationalityPage;
