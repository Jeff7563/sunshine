import { FaFlag } from 'react-icons/fa6';
import { useEffect } from 'react';
import SearchFilter from '../../../shared/components/SearchFilter';
import IsActive from '../../../shared/components/IsActive';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import ActionButtons from '../../../shared/components/ActionButtons';
import type { StatusItem, StatusFormData } from '../types';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import FormSection from '../../../shared/components/FormSection';
import FormInput from '../../../shared/components/FormInput';
import { usePdProductStatus } from '@/regionAPI/pd';

const INITIAL_STATUS_FORM: StatusFormData = {
  status_name: '',
  warehouse_id: '',
  is_active: true,
};

const StatusSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    setItems,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<StatusItem, StatusFormData>({
    initialData: [],
    initialForm: INITIAL_STATUS_FORM,
    idField: 'status_id',
    searchFields: ['status_id', 'status_name', 'warehouse_id'],
    toFormData: (item) => ({
      status_name: item.status_name,
      warehouse_id: item.warehouse_id,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      status_id: id,
      status_name: form.status_name,
      warehouse_id: Number(form.warehouse_id),
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.status_name || !form.warehouse_id ? '?????????????????? ??? Warehouse ID' : null),
    deleteConfirmText: '???????????????????????????????',
    entityLabel: '???????????',
  });

  const { data: statusRows } = usePdProductStatus();

  useEffect(() => {
    setItems(
      statusRows.map((row) => ({
        id: row.id,
        status_id: row.id,
        status_name: row.name,
        warehouse_id: 0,
        is_active: true,
      }))
    );
  }, [statusRows, setItems]);

  const columns: ColumnDefinition<StatusItem>[] = [
    {
      header: 'Status ID',
      key: 'status_id',
      width: '25%',
    },
    {
      header: '?????????',
      key: 'status_name',
    },
    {
      header: 'Warehouse ID',
      key: 'warehouse_id',
    },
    {
      header: '?????',
      align: 'center',
      width: '150px',
      render: (item) => (
        <span className={item.isActive !== false ? 'text-green-600' : 'text-red-600'}>
          {item.isActive !== false ? '????' : '???'}
        </span>
      ),
    },
    {
      header: '??????',
      align: 'center',
      width: '120px',
      render: (item) => (
        <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.status_id)} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader title="???????????" subtitle="???????????????????????????????????" icon={FaFlag} />

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? '???????????' : '????????????????????'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="?????????" placeholder="???? ????????????" required
              value={formData.status_name}
              onChange={(v) => updateField('status_name', v as string)}
            />
            <FormInput
              label="Warehouse ID" placeholder="???? 1" required type="number"
              value={formData.warehouse_id}
              onChange={(v) => updateField('warehouse_id', v)}
            />
          </div>
          <div className="mt-4">
            <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
          </div>
          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      <DashboardMainTable<StatusItem>
        title="?????????????????????????"
        subtitle="???????????"
        icon={FaFlag}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? '???????????????????' : '???????????'}
        headerActions={
          <>
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="????? status_id, ?????????, warehouse_id..." />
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

export default StatusSetup;
