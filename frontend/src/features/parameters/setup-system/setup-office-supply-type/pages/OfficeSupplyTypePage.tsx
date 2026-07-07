import { FaBoxArchive } from 'react-icons/fa6';
import FormInput from '@/components/setup/FormInput';
import FormSection from '@/components/setup/FormSection';
import IsActive from '@/components/setup/IsActive';
import { DashboardMainTable } from '@/components';
import type { ColumnDefinition } from '@/components';
import SetupPageHeader from '@/components/setup/SetupPageHeader';
import NotifySave from '@/components/notifysave/NotifySave';
import ActionButtons from '@/components/setup/ActionButtons';
import SearchFilter from '@/components/setup/SearchFilter';
import {
  useOfficeSupplyTypePage,
  type OfficeSupplyTypeItem,
} from '@/regionAPI/pd/pd_product_consumable_types';

const OfficeSupplyTypePage = () => {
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
    error,
  } = useOfficeSupplyTypePage();

  const columns: ColumnDefinition<OfficeSupplyTypeItem>[] = [
    {
      header: 'รหัส',
      key: 'code',
      width: '15%',
    },
    {
      header: 'ชื่อ',
      key: 'name',
      width: '30%',
    },
    {
      header: 'หมายเหตุ',
      key: 'remark',
      width: '30%',
      render: (item) => item.remark || '-',
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '10%',
      render: (item) => (
        <span className={item.is_active !== false ? 'text-green-600' : 'text-red-600'}>
          {item.is_active !== false ? 'เปิด' : 'ปิด'}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '120px',
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประเภทของใช้สำนักงาน"
        subtitle="จัดการข้อมูลประเภทของใช้สำนักงานที่ใช้งานในระบบ"
        icon={FaBoxArchive}
      />

      {error && (
        <div className="rounded-md bg-red-50 p-4 text-red-700 text-sm">
          เกิดข้อผิดพลาด: {error}
        </div>
      )}

      <FormSection
        id="form-section"
        title={editingId !== null ? 'แก้ไขข้อมูล' : 'เพิ่มประเภทของใช้สำนักงานใหม่'}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormInput
            label="รหัส"
            placeholder="เช่น OS-001"
            required
            value={formData.code}
            onChange={(v) => updateField('code', v as string)}
          />
          <FormInput
            label="ชื่อ"
            placeholder="เช่น เครื่องเขียน, กระดาษ"
            required
            value={formData.name}
            onChange={(v) => updateField('name', v as string)}
          />
          <FormInput
            label="หมายเหตุ"
            placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)"
            value={formData.remark}
            onChange={(v) => updateField('remark', v as string)}
          />
        </div>

        <div className="mt-4">
          <IsActive
            value={formData.is_active}
            onChange={(v) => updateField('is_active', v)}
          />
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable<OfficeSupplyTypeItem>
        title="รายการประเภทของใช้สำนักงาน"
        subtitle="ข้อมูลประเภทของใช้สำนักงานทั้งหมด"
        icon={FaBoxArchive}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ยังไม่มีข้อมูล'}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหารหัส, ชื่อ, หมายเหตุ..."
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

export default OfficeSupplyTypePage;
