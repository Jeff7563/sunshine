import { TbUsers } from "react-icons/tb";
import { FaUsers } from "react-icons/fa6";

import FormInput from '@/components/setup/FormInput';
import IsActive from '@/components/setup/IsActive';
import SetupPageHeader from '@/components/setup/SetupPageHeader';
import FormSection from '@/components/setup/FormSection';
import SearchFilter from '@/components/setup/SearchFilter';
import { DashboardMainTable } from '@/components';
import ActionButtons from '@/components/setup/ActionButtons';
import NotifySave from '@/components/notifysave/NotifySave';
import type { CustomerGroupItem } from '@/regionAPI/ctm/ctm_group/uiTypes';
import type { ColumnDefinition  } from '@/components';
import { useCustomerGroupPage } from '@/regionAPI/ctm/ctm_group/useCustomerGroupPage';

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const CustomerGroupSetup = () => {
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
  } = useCustomerGroupPage();

  const columns: ColumnDefinition<CustomerGroupItem>[] = [
    {
      header: "รหัสกลุ่ม",
      key: "group_code",
      width: "20%",
    },
    {
      header: 'ชื่อกลุ่ม',
      key: 'group_name',
      width: '50%',
    },
    {
      header: "% ส่วนลด",
      key: "discount",
      align: "center",
      width: "10%",
      render: (item) =>
        Number(item.discount ?? 0) === 0 ? <span /> : <span>{Number(item.discount)}</span>,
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
      width: "10%",
      render: (item: CustomerGroupItem) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const headerActions = (
    <>
      <SearchFilter
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="ค้นหารหัสกลุ่ม, ชื่อกลุ่ม..."
      />
      </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="กลุ่มลูกค้า"
        subtitle="จัดการข้อมูลกลุ่มลูกค้า"
        icon={TbUsers}
      />

      <FormSection
        id="form-section"
        title={
          editingId !== null ? "แก้ไขกลุ่มลูกค้า" : "เพิ่มกลุ่มลูกค้าใหม่"
        }
        icon={TbUsers}
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <FormInput
            label="รหัสกลุ่ม"
            placeholder="ระบุรหัสกลุ่มลูกค้า"
            value={formData.group_code}
            onChange={(value) =>
              setFormData({ ...formData, group_code: String(value) })
            }
            required
          />
          <FormInput
            label="ชื่อกลุ่ม"
            placeholder="ระบุชื่อกลุ่มลูกค้า"
            value={formData.group_name}
            onChange={(value) =>
              setFormData({ ...formData, group_name: String(value) })
            }
            required
          />
          <FormInput
            label="% ส่วนลด"
            placeholder="0-100"
            type="number"
            value={formData.discount}
            onChange={(value) =>
              setFormData({
                ...formData,
                discount: value === "" ? "" : String(value),
              })
            }
          />
          <div className="flex items-center">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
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

      <DashboardMainTable
        title="รายการกลุ่มลูกค้า"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaUsers}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        error={error}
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

export default CustomerGroupSetup;
