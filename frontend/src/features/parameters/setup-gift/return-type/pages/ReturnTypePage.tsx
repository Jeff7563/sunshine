import { FaRotateLeft } from "react-icons/fa6";
import InputField from "@/components/forms/InputField";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from '@/components';
import SearchFilter from "@/components/setup/SearchFilter";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import type { ReturnTypeItem } from '@/regionAPI/pr/pr_return_type/types';
import { useReturnTypePage } from '@/regionAPI/pr/pr_return_type/useReturnTypePage';
import type { ColumnDefinition } from '@/components';

const ReturnTypePage = () => {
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
  } = useReturnTypePage();

  const columns: ColumnDefinition<ReturnTypeItem>[] = [
    {
      header: "รหัส",
      key: "return_type_code",
      width: "150px",
    },
    {
      header: "ชื่อประเภทการคืน",
      key: "return_type_name",
      width: "30%",
    },
    {
      header: "หมายเหตุ",
      key: "return_type_remarks",
      render: (item) => item.return_type_remarks || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "150px",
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
          onDelete={() => handleDelete(item.return_type_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประเภทการคืน"
        subtitle="จัดการข้อมูลประเภทการคืนสินค้า"
        icon={FaRotateLeft}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
          <div>
            <InputField
              label="รหัสประเภทการคืน"
              placeholder="เช่น RT001"
              required
              value={formData.return_type_code}
              onChange={(e) => updateField("return_type_code", e.target.value)}
            />
          </div>

          <div>
            <InputField
              label="ชื่อประเภทการคืน"
              placeholder="เช่น คืนสินค้าเสียหาย"
              required
              value={formData.return_type_name}
              onChange={(e) => updateField("return_type_name", e.target.value)}
            />
          </div>

          <div>
            <InputField
              label="หมายเหตุ"
              placeholder="ใส่ข้อมูลเพิ่มเติม..."
              value={formData.return_type_remarks}
              onChange={(e) => updateField("return_type_remarks", e.target.value)}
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

      <DashboardMainTable<ReturnTypeItem>
        title="รายการข้อมูลประเภทการคืนทั้งหมด"
        subtitle="ประเภทการคืน"
        icon={FaRotateLeft}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อประเภทการคืน, หมายเหตุ..."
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

export default ReturnTypePage;
