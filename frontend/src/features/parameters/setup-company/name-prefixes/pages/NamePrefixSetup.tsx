import { TbUser } from "react-icons/tb";
import { FaUser } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import type { NamePrefix } from '@/regionAPI/ctm/ctm_prefix/uiTypes';
import { DashboardMainTable } from '@/components';
import type { ColumnDefinition  } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import NotifySave from '@/components/notifysave/NotifySave';
import { useNamePrefixPage } from "@/regionAPI/ctm/ctm_prefix/useNamePrefixPage";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const NamePrefixSetup = () => {
  const {
    editingId,
    formData,
    setFormData,
    searchTerm,
    setSearchTerm,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
  } = useNamePrefixPage();

  const columns: ColumnDefinition<NamePrefix>[] = [
    {
      header: "รหัสคำนำหน้า",
      key: "code",
      width: "15%",
    },
    {
      header: "คำนำหน้าชื่อ",
      key: "name",
      width: "25%",
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      width: "35%",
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
      width: "15%",
      render: (item: NamePrefix) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัส, คำนำหน้าชื่อ..."
        />
      </div>
      </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="คำนำหน้าชื่อ"
        subtitle="จัดการข้อมูลคำนำหน้าชื่อ"
        icon={TbUser}
      />

      <FormSection
        id="form-section"
        title={editingId ? "แก้ไขคำนำหน้าชื่อ" : "เพิ่มคำนำหน้าชื่อใหม่"}
        className="transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="รหัสคำนำหน้า"
            placeholder="เช่น 01, 02"
            value={formData.code}
            onChange={(value) =>
              setFormData({ ...formData, code: String(value) })
            }
            required
          />
          <FormInput
            label="คำนำหน้าชื่อ"
            placeholder="ระบุคำนำหน้าชื่อ"
            value={formData.name}
            onChange={(value) =>
              setFormData({ ...formData, name: String(value) })
            }
            required
          />
          <FormInput
            label="หมายเหตุ"
            placeholder="หมายเหตุ (ถ้ามี)"
            value={formData.remark ?? ""}
            onChange={(value) =>
              setFormData({ ...formData, remark: String(value) })
            }
          />
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable<NamePrefix>
        title="รายการคำนำหน้าชื่อ"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaUser}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        headerActions={headerActions}
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: PAGE_SIZE_OPTIONS,
        }}
      />
    </div>
  );
};

export default NamePrefixSetup;
