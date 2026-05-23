import { FaSwatchbook } from 'react-icons/fa6';
import { useEffect } from 'react';
import FormInput from '@/features/parameters/shared/components/FormInput';
import FormSection from '@/features/parameters/shared/components/FormSection';
import IsActive from '../../../shared/components/IsActive';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../../shared/components/SetupAddButton';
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
    validate: (form) => (!form.brand_name || !form.model_name ? 'กรุณาระบุชื่อยี่ห้อและรุ่น' : null),
    deleteConfirmText: 'คุณต้องการลบข้อมูลนี้หรือไม่?',
    entityLabel: 'รุ่นสินค้า',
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
      header: 'ยี่ห้อ',
      key: 'brand_name',
      width: '30%',
    },
    {
      header: 'รุ่น',
      key: 'model_name',
    },
    {
      header: 'คำอธิบาย',
      key: 'description',
      render: (item) => item.description || '-',
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '150px',
      render: (item) => (
        <span className={item.is_active !== false ? 'text-green-600' : 'text-red-600'}>
          {item.is_active !== false ? 'ใช้งาน' : 'ไม่ใช้งาน'}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '120px',
      render: (item) => (
        <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.design_id)} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader title="รุ่นสินค้า" subtitle="จัดการข้อมูลรุ่นสินค้า" icon={FaSwatchbook} />

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูลรุ่นสินค้า' : 'เพิ่มข้อมูลรุ่นสินค้าใหม่'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="ยี่ห้อ" placeholder="เช่น Honda" required
              value={formData.brand_name}
              onChange={(v) => updateField('brand_name', v as string)}
            />
            <FormInput
              label="รุ่น" placeholder="เช่น CB150R" required
              value={formData.model_name}
              onChange={(v) => updateField('model_name', v as string)}
            />
            <div className="lg:col-span-3">
              <FormInput
                label="คำอธิบาย"
                placeholder="ใส่ข้อมูลเพิ่มเติม..."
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
        title="รายการข้อมูลรุ่นสินค้าทั้งหมด"
        subtitle="รุ่นสินค้า"
        icon={FaSwatchbook}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ยังไม่มีข้อมูล'}
        headerActions={
          <>
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหา ยี่ห้อ, รุ่น, คำอธิบาย..." />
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
