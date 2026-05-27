import { FaRuler } from 'react-icons/fa6';
import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import IsActive from '../../../shared/components/IsActive';
import { DashboardMainTable } from '@/components';
import { useSetupCrud } from '../../../setup-product/shared/hooks/useSetupCrud';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import SetupAddButton from '@/features/parameters/shared/components/SetupAddButton';
import SetupFormActions from '../../../setup-product/shared/components/SetupFormActions';
import ActionButtons from '../../../shared/components/ActionButtons';
import SearchFilter from '../../../shared/components/SearchFilter';
import type { UnitItem, UnitFormData } from '../types';

const UNIT_INITIAL_FORM: UnitFormData = {
  unit_name: '',
  is_active: true,
};

const UnitPage = () => {
  const {
    editingId,
    showForm,
    setShowForm,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<UnitItem, UnitFormData>({
    initialData: [],
    initialForm: UNIT_INITIAL_FORM,
    idField: 'unit_id',
    searchFields: ['unit_id', 'unit_name'],
    toFormData: (item: UnitItem) => ({
      unit_name: item.unit_name,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form: UnitFormData, id: number) => ({
      unit_id: id,
      unit_name: form.unit_name,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form: UnitFormData) => {
      if (!form.unit_name) return 'กรุณากรอกชื่อหน่วยนับ';
      return null;
    },
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบหน่วยนับนี้?',
    entityLabel: 'หน่วยนับ',
  });

  const columns = [
    {
      header: 'ID',
      key: 'unit_id',
      width: '15%',
    },
    {
      header: 'ชื่อหน่วยนับ',
      key: 'unit_name',
    },
    {
      header: 'สถานะ',
      align: 'center' as const,
      width: '15%',
      render: (item: UnitItem) => (
        <span className={item.is_active !== false ? 'text-green-600' : 'text-red-600'}>
          {item.is_active !== false ? 'เปิด' : 'ปิด'}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center' as const,
      width: '120px',
      render: (item: UnitItem) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.unit_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="Setup หน่วยนับ"
        subtitle="จัดการข้อมูลหน่วยนับสำหรับใช้ในระบบ"
        icon={FaRuler}
      />

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="ชื่อหน่วยนับ"
              placeholder="เช่น คัน, ชิ้น, แพ็ค"
              value={formData.unit_name}
              onChange={(v) => updateField('unit_name', v as string)}
              required
            />
          </div>

          <div className="mt-4">
            <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
          </div>

          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      <DashboardMainTable<any>
        title="Setup หน่วยนับ"
        subtitle="จัดการข้อมูลหน่วยนับสำหรับใช้ในระบบ"
        icon={FaRuler}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
        headerActions={
          <>
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหา id, ชื่อหน่วยนับ..." />
            {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}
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

export default UnitPage;