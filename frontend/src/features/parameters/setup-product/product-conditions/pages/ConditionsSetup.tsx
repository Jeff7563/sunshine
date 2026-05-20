import { FaShieldHalved } from 'react-icons/fa6';
import FormInput from '@/features/parameters/shared/components/FormInput';
import FormSection from '@/features/parameters/shared/components/FormSection';
import IsActive from '../../../shared/components/IsActive';
import SearchFilter from '../../../shared/components/SearchFilter';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import AddDataButton from "@/features/parameters/shared/components/AddDataButton";
import SetupFormActions from '../../shared/components/SetupFormActions';
import ActionButtons from '../../../shared/components/ActionButtons';
import type { ConditionItem, ConditionFormData } from '../types';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const ConditionsSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<ConditionItem, ConditionFormData>({
    initialData: UI_CONDITIONS as any,
    initialForm: INITIAL_CONDITION_FORM as any,
    searchFields: ['cond_id', 'cond_name'],
    toFormData: (item) => ({
      cond_name: item.cond_name,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({ id, cond_id: id, cond_name: form.cond_name, isActive: form.is_active, is_active: form.is_active }),
    validate: (form) => (!form.cond_name ? '??????????????????????' : null),
    idField: 'cond_id',
    deleteConfirmText: '???????????????????????????????????',
    entityLabel: '?????????',
  });

  const columns: ColumnDefinition<ConditionItem>[] = [
    {
      header: 'Cond ID',
      key: 'cond_id',
      width: '30%',
    },
    {
      header: '?????????????',
      key: 'cond_name',
    },
<<<<<<< HEAD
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
=======
    {
      header: '?????',
      align: 'center',
      width: '150px',
      render: (item) => (
        <span className={item.is_active ?? item.isActive !== false ? 'text-green-600' : 'text-red-600'}>
          {item.is_active ?? item.isActive !== false ? '????' : '???'}
>>>>>>> c210bc1da257681e17a68602b96640504cae594f
        </span>
      ),
    },
    {
      header: '??????',
      align: 'center',
      width: '120px',
      render: (item) => (
        <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.cond_id)} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader title="?????????" subtitle="?????????????????????????????????" icon={FaShieldHalved} />

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? '???????????' : '????????????????????'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="?????????????" placeholder="???? ?????????" required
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
        title="?????????????????????????"
        subtitle="?????????"
        icon={FaShieldHalved}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? '???????????????????' : '???????????'}
        headerActions={
          <>
<<<<<<< HEAD
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหา Cond ID, ชื่อสภาพพาหนะ..." />
            {!showForm && editingId === null && <AddDataButton onClick={() => setShowForm(true)} />}
=======
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="????? Cond ID, ?????????????..." />
            {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}
>>>>>>> c210bc1da257681e17a68602b96640504cae594f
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
