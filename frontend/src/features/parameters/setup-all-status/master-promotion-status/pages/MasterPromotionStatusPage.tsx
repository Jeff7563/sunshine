import { FaBullhorn } from "react-icons/fa6";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from '@/components';
import SearchFilter from "@/components/setup/SearchFilter";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import type { MasterPromotionStatusItem } from '@/regionAPI/pr/pr_master_promotion_status/types';
import { useMasterPromotionStatusPage } from '@/regionAPI/pr/pr_master_promotion_status/useMasterPromotionStatusPage';
import type { ColumnDefinition } from '@/components';

const MasterPromotionStatusPage = () => {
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
  } = useMasterPromotionStatusPage();

  const columns: ColumnDefinition<MasterPromotionStatusItem>[] = [
    {
      header: "รหัสสถานะ",
      key: "master_promotion_status_code",
      width: "150px",
    },
    {
      header: "ชื่อสถานะ",
      key: "master_promotion_status_name",
    },
    {
      header: "หมายเหตุ",
      key: "master_promotion_status_remarks",
      render: (item) => item.master_promotion_status_remarks || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "120px",
      render: (item) => (
        <span
          className={
            (item.is_active ?? item.isActive !== false)
              ? "text-green-600"
              : "text-red-600"
          }
        >
          {(item.is_active ?? item.isActive !== false) ? "ใช้งาน" : "ไม่ใช้งาน"}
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
          onDelete={() => handleDelete(item.master_promotion_status_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สถานะโปรโมชันกลาง"
        subtitle="จัดการข้อมูลสถานะโปรโมชันกลางทั้งหมด"
        icon={FaBullhorn}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
          <div>
            <FormInput
              label="รหัสสถานะ"
              placeholder="เช่น ACTIVE, PENDING"
              required
              value={formData.master_promotion_status_code}
              onChange={(v) => updateField("master_promotion_status_code", v as string)}
            />
          </div>

          <div>
            <FormInput
              label="ชื่อสถานะ"
              placeholder="เช่น ใช้งานได้"
              required
              value={formData.master_promotion_status_name}
              onChange={(v) => updateField("master_promotion_status_name", v as string)}
            />
          </div>

          <div>
            <FormInput
              label="หมายเหตุ"
              placeholder="ใส่ข้อมูลเพิ่มเติม..."
              value={formData.master_promotion_status_remarks}
              onChange={(v) => updateField("master_promotion_status_remarks", v as string)}
            />
          </div>

          <div className="flex items-center h-11">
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

      <DashboardMainTable<MasterPromotionStatusItem>
        title="รายการข้อมูลสถานะโปรโมชันกลางทั้งหมด"
        subtitle="สถานะโปรโมชันกลาง"
        icon={FaBullhorn}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อสถานะ, หมายเหตุ..."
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

export default MasterPromotionStatusPage;
