import { ProductSetupSegmentRecord } from '@/regionAPI/pd/pd_product_setup_segment/types';
import { FaCar } from "react-icons/fa6";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import SearchFilter from "@/components/setup/SearchFilter";
import FormInput from "@/components/setup/FormInput";
import type { ColumnDefinition } from "@/components";
import { useProductSegmentPage } from "@/regionAPI/pd/pd_product_setup_segment/useProductSegmentPage";
import type { PdProductsegmentRecord } from "@/regionAPI/pd/pd_product_setup_segment/types";

interface SegmentPageProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const SegmentPage = ({
  hideTable = false,
  hideForm = false,
}: SegmentPageProps) => {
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
    error,
  } = useProductSegmentPage();

  const columns: ColumnDefinition<ProductSetupSegmentRecord>[] = [
    {
      header: "รหัสระบบเกียร์",
      key: "code",
      width: "20%",
    },
    {
      header: "ชื่อระบบเกียร์",
      key: "name",
      width: "50%",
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
      width: "80px",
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
        title="ตั้งค่าผลิตภัณฑ์โครงสร้าง "
        subtitle="Setup ผลิตภัณฑ์โครงสร้าง - จัดการข้อมูลผลิตภัณฑ์โครงสร้าง "
        icon={FaCar}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={
            editingId !== null
              ? "แก้ไขข้อมูลผลิตภัณฑ์โครงสร้าง"
              : "เพิ่มข้อมูลผลิตภัณฑ์โครงสร้างใหม่"
          }
        >
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded mb-4">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="รหัสระบบเกียร์"
              placeholder="เช่น MT, AT, CVT"
              value={formData.code}
              onChange={(v) => setFormData({ ...formData, code: String(v) })}
              required
            />
            <FormInput
              label="ชื่อระบบเกียร์"
              placeholder="เช่น เกียร์ธรรมดา, ออโต้, CVT"
              value={formData.name}
              onChange={(v) => setFormData({ ...formData, name: String(v) })}
              required
            />
            <div className="mt-4">
              <IsActive
                value={formData.is_active ?? true}
                onChange={(v) => setFormData({ ...formData, is_active: v })}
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
      )}

      {!hideTable && (
        <DashboardMainTable
          title="รายการผลิตภัณฑ์โครงสร้าง (ระบบเกียร์)"
          subtitle={`${pagination.totalItems} รายการ`}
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
                placeholder="ค้นหารหัส, ชื่อผลิตภัณฑ์โครงสร้าง..."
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

export default SegmentPage;
