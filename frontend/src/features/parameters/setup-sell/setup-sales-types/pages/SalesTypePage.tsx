import { FaMoneyCheckDollar } from "react-icons/fa6";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from "@/components";
import { useSalesTypePage } from '@/regionAPI/sl/sl_types_sell/useSalesTypePage';
import SetupPageHeader from "@/components/setup/SetupPageHeader";

import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import SearchFilter from "@/components/setup/SearchFilter";
import type { SalesTypeItem } from '@/regionAPI/sl/sl_types_sell/uiTypes';
import type { ColumnDefinition } from "@/components";

const SalesTypePage = () => {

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
    loading,
  } = useSalesTypePage();

  const columns: ColumnDefinition<SalesTypeItem>[] = [
    {
      header: "ID",
      key: "sales_type_id",
      width: "10%",
    },
    {
      header: "รหัสประเภทการขาย",
      key: "sales_type_code",
      width: "20%",
    },
    {
      header: "ชื่อประเภทการขาย",
      key: "sales_type_name",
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
            onDelete={() => handleDelete(item.sales_type_id)}
          />
        </div>
      ),
    },
  ];

  const handleCancelForm = () => {
    resetForm();
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="Setup ประเภทการขาย"
        icon={FaMoneyCheckDollar}
      />

      <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="รหัสประเภทการขาย"
              placeholder="เช่น CASH, CREDIT"
              value={formData.sales_type_code}
              onChange={(v) => updateField("sales_type_code", v as string)}
              required
            />

            <FormInput
              label="ชื่อประเภทการขาย"
              placeholder="เช่น ขายสด, ขายผ่อน"
              value={formData.sales_type_name}
              onChange={(v) => updateField("sales_type_name", v as string)}
              required
            />

            <div>
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับประเภทการขายนี้..."
                value={formData.remark}
                onChange={(v) => updateField("remark", v as string)}
              />
            </div>
          </div>

          <div className="mt-4">
            <IsActive
              value={formData.is_active}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>

          <NotifySave
            editingId={editingId}
            onCancel={handleCancelForm}
            onSubmit={handleSubmit}
            formData={formData}/>
        </FormSection>

      <DashboardMainTable<any>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="Setup ประเภทการขาย"
        icon={FaMoneyCheckDollar}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา รหัส, ชื่อประเภทการขาย..."
            />
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: 10,
          onPageChange: (page) => pagination.setCurrentPage(page),
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default SalesTypePage;
