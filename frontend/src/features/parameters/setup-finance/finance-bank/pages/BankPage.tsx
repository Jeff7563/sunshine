import { TbBuildingBank } from "react-icons/tb";
import { FaBuildingColumns } from "react-icons/fa6";
import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components";
import NotifySave from "@/components/notifysave/NotifySave";
import type { BankItem } from '@/regionAPI/bk/bk_bank_company/types';
import { useBankCompanyPage } from '@/regionAPI/bk/bk_bank_company/useBankCompanyPage';

const BankPage = () => {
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
    loading,
  } = useBankCompanyPage();

  const columns: ColumnDefinition<BankItem>[] = [
    {
      header: "รหัสธนาคาร",
      key: "bank_company_code",
      width: "15%",
    },
    {
      header: "ชื่อธนาคาร",
      key: "bank_company_name",
      width: "25%",
    },
    {
      header: "รายละเอียดธนาคาร",
      key: "description",
      width: "25%",
      render: (item) => item.description || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "120px",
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
      width: "10%",
      render: (item) => (
        <button
          onClick={() => handleEdit(item)}
          className="text-primary-600 hover:text-primary-800 font-medium text-sm transition-colors"
        >
          แก้ไข
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ธนาคาร"
        subtitle="Setup ข้อมูลธนาคาร - จัดการข้อมูลธนาคาร"
        icon={TbBuildingBank}
      />

      <FormSection
        id="form-section"
        title={
          editingId !== null ? "แก้ไขข้อมูลธนาคาร" : "เพิ่มข้อมูลธนาคารใหม่"
        }
        icon={TbBuildingBank}
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-4 items-end">
          <FormInput
            label="รหัสธนาคาร"
            placeholder="ระบุรหัสธนาคาร"
            required
            value={formData.bank_company_code}
            onChange={(val) => updateField("bank_company_code", String(val))}
            disabled={editingId !== null}
          />
          <FormInput
            label="ชื่อธนาคาร"
            placeholder="ระบุชื่อธนาคาร"
            required
            value={formData.bank_company_name}
            onChange={(val) => updateField("bank_company_name", String(val))}
          />
          <FormInput
            label="รายละเอียดธนาคาร"
            placeholder="ระบุรายละเอียดเพิ่มเติม..."
            value={formData.description || ""}
            onChange={(val) => updateField("description", String(val))}
          />
          <div className="pb-2">
            <IsActive
              value={!!formData.is_active}
              onChange={(val) => updateField("is_active", val)}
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

      <DashboardMainTable<BankItem>
        title="รายการธนาคาร"
        subtitle="รายการข้อมูลธนาคาร"
        icon={FaBuildingColumns}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลค้นหา" : "ไม่มีข้อมูล"}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหารหัส, ชื่อธนาคาร..."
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

export default BankPage;
