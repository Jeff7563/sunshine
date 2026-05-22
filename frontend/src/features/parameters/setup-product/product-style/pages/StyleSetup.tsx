import { FaSwatchbook } from 'react-icons/fa6';
import { useEffect } from 'react';
import FormInput from '@/features/parameters/shared/components/FormInput';
import FormSection from '@/features/parameters/shared/components/FormSection';
import IsActive from '../../../shared/components/IsActive';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import ActionButtons from '../../../shared/components/ActionButtons';
import type { StyleItem, StyleFormData } from '../types';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import SearchFilter from '../../../shared/components/SearchFilter';
import { usePdProductDesignStyle } from '@/regionAPI/pd';

const INITIAL_STYLE_FORM: StyleFormData = {
  brand_name: '',
  model_name: '',
  description: '',
  is_active: true,
};


const StyleSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    setItems,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<StyleItem, StyleFormData>({
    initialData: [],
    initialForm: INITIAL_STYLE_FORM,
    searchFields: ['brand_name', 'model_name', 'description'],
    idField: 'design_id',
    toFormData: (item) => ({
      brand_name: item.brand_name,
      model_name: item.model_name,
      description: item.description ?? '',
      is_active: item.is_active !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      design_id: id,
      brand_name: form.brand_name,
      model_name: form.model_name,
      description: form.description,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.brand_name || !form.model_name ? '??????????????????????' : null),
    deleteConfirmText: '???????????????????????????????',
    entityLabel: '???????????',
  });

  const { data: styleRows } = usePdProductDesignStyle();

  useEffect(() => {
    setItems(
      styleRows.map((row) => ({
        id: row.id,
        design_id: row.id,
        brand_name: row.name,
        model_name: '',
        description: '',
        is_active: true,
      }))
    );
  }, [styleRows, setItems]);

  const columns: ColumnDefinition<StyleItem>[] = [
    {
      header: '??????',
      key: 'brand_name',
      width: '30%',
    },
    {
      header: '????',
      key: 'model_name',
    },
    {
      header: '??????????',
      key: 'description',
      render: (item) => item.description || '-',
    },
    {
      header: '?????',
      align: 'center',
      width: '150px',
      render: (item) => (
        <span className={item.is_active !== false ? 'text-green-600' : 'text-red-600'}>
          {item.is_active !== false ? '????' : '???'}
        </span>
      ),
    },
    {
      header: '??????',
      align: 'center',
      width: '120px',
      render: (item) => (
        <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.design_id)} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader title="???????????" subtitle="??????????????????????????????????????" icon={FaSwatchbook} />

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? '???????????' : '????????????????????'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="??????" placeholder="???? Honda" required
              value={formData.brand_name}
              onChange={(v) => updateField('brand_name', v as string)}
            />
            <FormInput
              label="????" placeholder="???? CB150R" required
              value={formData.model_name}
              onChange={(v) => updateField('model_name', v as string)}
            />
            <div className="lg:col-span-3">
              <FormInput
                label="??????????"
                placeholder="??????????????????..."
                value={formData.description} type="textarea" rows={2}
                onChange={(v) => updateField('description', v as string)}
              />
            </div>
          </div>
          <div className="mt-4">
            <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
          </div>
          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      <DashboardMainTable<StyleItem>
        title="?????????????????????????"
        subtitle="???????????"
        icon={FaSwatchbook}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? '???????????????????' : '???????????'}
        headerActions={
          <>
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="???????????, ????, ??????????..." />
            {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default StyleSetup;
