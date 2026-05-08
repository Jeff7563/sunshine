import { FaShieldHalved } from 'react-icons/fa6';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import SearchFilter from '../../../shared/components/SearchFilter';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import ActionButtons from '../../shared/components/ActionButtons';
import type { ConditionItem, ConditionFormData } from '../types';
import { CONDITION_MOCK_DATA, CONDITION_INITIAL_FORM } from '../mocks/conditions.mocks';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const ConditionsSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField, setItems,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<ConditionItem, ConditionFormData>({
    initialData: CONDITION_MOCK_DATA,
    initialForm: CONDITION_INITIAL_FORM,
    searchFields: ['cond_id', 'cond_name'],
    toFormData: (item) => ({
      cond_name: item.cond_name,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({ id, cond_id: id, cond_name: form.cond_name, isActive: form.is_active, is_active: form.is_active }),
    validate: (form) => (!form.cond_name ? 'กรุณากรอกชื่อสภาพพาหนะ' : null),
    idField: 'cond_id',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบสภาพพาหนะนี้?',
    entityLabel: 'สภาพพาหนะ',
  });

  const columns: ColumnDefinition<ConditionItem>[] = [
    {
      header: 'Cond ID',
      key: 'cond_id',
      width: '30%',
    },
    {
      header: 'ชื่อสภาพพาหนะ',
      key: 'cond_name',
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '150px',
      render: (item) => (
        <IsActive value={item.is_active ?? item.isActive !== false} onChange={(v) => {
          setItems((prev: ConditionItem[]) => prev.map(it =>
            it.cond_id === item.cond_id ? { ...it, is_active: v, isActive: v } : it
          ));
        }} />
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '120px',
      render: (item) => (
        <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.cond_id)} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader title="สภาพพาหนะ" subtitle="จัดการข้อมูลสภาพพาหนะที่ใช้ในระบบ" icon={FaShieldHalved} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="ชื่อสภาพพาหนะ" placeholder="เช่น สภาพดีมาก" required
              value={formData.cond_name}
              onChange={(v) => updateField('cond_name', v as string)}
            />
          </div>
          <div className="mt-4">
            <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
          </div>
          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      <DashboardMainTable<ConditionItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="สภาพพาหนะ"
        icon={FaShieldHalved}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
        headerActions={
          <>
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหา Cond ID, ชื่อสภาพพาหนะ..." />
            {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}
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

export default ConditionsSetup;
