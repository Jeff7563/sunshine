import { FaReceipt } from "react-icons/fa6";
import InputField from "@/components/forms/InputField";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from '@/components';
import SearchFilter from "@/components/setup/SearchFilter";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import type { SalesStatusItem } from '@/regionAPI/sl/sl_new_sales_status/types';
import { useNewSalesStatusPage } from '@/regionAPI/sl/sl_new_sales_status/useNewSalesStatusPage';
import type { ColumnDefinition } from '@/components';

const NewSalesStatusPage = () => {
  const {
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    resetForm,
  } = useNewSalesStatusPage();

  

  const columns: ColumnDefinition<SalesStatusItem>[] = [
    {
      header: "รหัสสถานะ",
      key: "sales_status_code",
      width: "150px",
    },
    {
      header: "ชื่อสถานะ",
      key: "sales_status_name",
    },
    {
      header: "หมายเหตุ",
      key: "sales_status_remarks",
      render: (item) => item.sales_status_remarks || "-",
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
          
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สถานะบันทึกการขาย"
        subtitle="จัดการข้อมูลสถานะบันทึกการขาย"
        icon={FaReceipt}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
          <InputField
            label="รหัสสถานะ"
            placeholder="เช่น DRAFT, CONFIRMED"
            required
            value={formData.sales_status_code}
            onChange={(e) => updateField("sales_status_code", e.target.value)}
          />

          <InputField
            label="ชื่อสถานะ"
            placeholder="เช่น ฉบับร่าง"
            required
            value={formData.sales_status_name}
            onChange={(e) => updateField("sales_status_name", e.target.value)}
          />

          <InputField
            label="หมายเหตุ"
            placeholder="ใส่ข้อมูลเพิ่มเติม..."
            value={formData.sales_status_remarks}
            onChange={(e) => updateField("sales_status_remarks", e.target.value)}
          />

          <div className="flex items-center h-[42px]">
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

      <DashboardMainTable<SalesStatusItem>
        title="รายการข้อมูลสถานะบันทึกการขายทั้งหมด"
        subtitle="สถานะบันทึกการขาย"
        icon={FaReceipt}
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

export default NewSalesStatusPage;
