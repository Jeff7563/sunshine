import { TbFileSad, TbList } from 'react-icons/tb';
import FormInput from '@/components/setup/FormInput';
import FormSection from '@/components/setup/FormSection';
import SetupPageHeader from '@/components/setup/SetupPageHeader';
import IsActive from '@/components/setup/IsActive';
import { DashboardMainTable } from '@/components';
import type { ColumnDefinition } from '@/components';
import NotifySave from '@/components/notifysave/NotifySave';
import ActionButtons from '@/components/setup/ActionButtons';
import SearchFilter from '@/components/setup/SearchFilter';
import { useRejectionReasonPage } from '@/regionAPI/sl/sl_rejection_reason/useRejectionReasonPage';
import type { RejectionReasonItem } from '@/regionAPI/sl/sl_rejection_reason/types';

const RejectionReasonPage = () => {
  const {
    editingId,
    formData,
    updateField,
    searchTerm,
    setSearchTerm,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
  } = useRejectionReasonPage();

  const columns: ColumnDefinition<RejectionReasonItem>[] = [
    {
      header: 'รหัสเหตุผล',
      key: 'reason_code',
      width: '15%',
      render: (item) => item.reason_code || '-',
    },
    {
      header: 'ชื่อเหตุผล',
      key: 'name',
      width: '30%',
    },
    {
      header: 'คำอธิบาย',
      key: 'description',
      width: '35%',
      render: (item) => item.description || '-',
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
        title="จัดการเหตุผลการปฏิเสธ"
        subtitle="จัดการข้อมูลเหตุผลสำหรับการปฏิเสธเอกสารหรือสถานะต่างๆ"
        icon={TbFileSad}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? 'แก้ไขเหตุผลการปฏิเสธ' : 'เพิ่มเหตุผลการปฏิเสธใหม่'}
        icon={TbFileSad}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormInput
            label="รหัสเหตุผล"
            placeholder="เช่น R001"
            value={formData.reason_code}
            onChange={(v) => updateField('reason_code', v as string)}
          />
          <FormInput
            label="ชื่อเหตุผล"
            placeholder="ระบุชื่อเหตุผลที่แสดงในระบบ"
            required
            value={formData.name}
            onChange={(v) => updateField('name', v as string)}
          />
          <div>
            <FormInput
              label="คำอธิบาย / รายละเอียด"
              placeholder="ระบุรายละเอียดเพิ่มเติมของเหตุผลนี้"
              value={formData.description}
              onChange={(v) => updateField('description', v as string)}
            />
          </div>
        </div>
        <div className="mt-4">
          <IsActive
            value={!!formData.is_active}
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

      <DashboardMainTable<RejectionReasonItem>
        title="รายการเหตุผลการปฏิเสธ"
        subtitle="เหตุผลทั้งหมดที่บันทึกไว้"
        icon={TbList}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหา รหัสเหตุผล, ชื่อเหตุผล, คำอธิบาย..."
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

export default RejectionReasonPage;
