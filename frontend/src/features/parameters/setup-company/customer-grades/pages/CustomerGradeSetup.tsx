import { TbStar } from "react-icons/tb";
import { FaStar } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import SegmentedControl from "@/components/forms/SegmentedControl";
import type { CustomerGrade } from '@/regionAPI/ctm/ctm_grade/types';
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components";
import ActionButtons from "@/components/setup/ActionButtons";
import NotifySave from '@/components/notifysave/NotifySave';
import { useCustomerGradePage } from "@/regionAPI/ctm/ctm_grade/useCustomerGradePage";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const CustomerGradeSetup = () => {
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
  } = useCustomerGradePage();

  const columns: ColumnDefinition<CustomerGrade>[] = [
    {
      header: "เกรด",
      key: "code",
      width: "25%",
    },
    {
      header: "รายละเอียดเกรดลูกค้า",
      key: "name",
      width: "35%",
    },
    {
      header: "อนุญาตให้วงเงินสินเชื่อ",
      align: "center",
      width: "15%",
      render: (item: CustomerGrade) => (
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${item.allow_credit ? "bg-primary-50 text-primary-600 border-primary-200" : "bg-gray-100 text-gray-500 border-gray-200"}`}
        >
          {item.allow_credit ? "อนุญาต" : "ไม่อนุญาต"}
        </span>
      ),
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      width: "15%",
      render: (item: CustomerGrade) => item.remark || "-",
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item: CustomerGrade) => (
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
          placeholder="ค้นหารหัสเกรด, รายละเอียด..."
        />
      </div>
      </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="เกรดลูกค้า"
        subtitle="จัดการเกรดลูกค้า"
        icon={TbStar}
      />

      <FormSection
        id="form-section"
        title={editingId ? "แก้ไขข้อมูลเกรดลูกค้า" : "เพิ่มข้อมูลเกรดลูกค้า"}
        className="transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="ระดับเกรด"
            placeholder="เช่น A, B, C, D"
            value={formData.code}
            onChange={(value) =>
              setFormData({ ...formData, code: String(value) })
            }
            required
          />
          <div>
            <FormInput
              label="รายละเอียดเกรด"
              placeholder="รายละเอียดเกณฑ์การจัดเกรดลูกค้า"
              value={formData.name}
              onChange={(value) =>
                setFormData({ ...formData, name: String(value) })
              }
              required
            />
          </div>
          <div >
            <FormInput
              label="หมายเหตุ"
              placeholder="หมายเหตุเพิ่มเติม (ถ้ามี)"
              value={formData.remark ?? ""}
              onChange={(value) =>
                setFormData({ ...formData, remark: String(value) })
              }
            />
          </div>
          <SegmentedControl
            
            label="อนุญาตวงเงินเครดิต"
            options={[
              { label: "อนุญาต", value: "allow" },
              { label: "ไม่อนุญาต", value: "deny" },
            ]}
            value={formData.allow_credit ? "allow" : "deny"}
            onChange={(value) =>
              setFormData({ ...formData, allow_credit: value === "allow" })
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

      <DashboardMainTable
        title="รายการเกรดลูกค้า"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaStar}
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

export default CustomerGradeSetup;
