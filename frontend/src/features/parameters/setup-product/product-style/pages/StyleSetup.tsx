import { FaSwatchbook } from 'react-icons/fa6';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import ActionButtons from '../../shared/components/ActionButtons';
import type { StyleItem, StyleFormData } from '../types';
import { STYLE_MOCK_DATA, STYLE_INITIAL_FORM } from '../mocks/style.mocks';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import SearchFilter from '../../../shared/components/SearchFilter';


const StyleSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    setItems,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<StyleItem, StyleFormData>({
    initialData: STYLE_MOCK_DATA,
    initialForm: STYLE_INITIAL_FORM,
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
    validate: (form) => (!form.brand_name || !form.model_name ? 'กรุณากรอกยี่ห้อและรุ่น' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบสไตล์นี้?',
    entityLabel: 'สไตล์สินค้า',
  });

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
      header: 'รายละเอียด',
      key: 'description',
      render: (item) => item.description || '-',
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '150px',
      render: (item) => (
        <IsActive
          value={item.is_active !== false}
          onChange={(v) => {
            setItems((prev) =>
              prev.map((it) => (it.design_id === item.design_id ? { ...it, is_active: v } : it))
            );
          }}
        />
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
      <SetupPageHeader title="สไตล์สินค้า" subtitle="จัดการข้อมูลสไตล์ของสินค้าที่ใช้ในระบบ" icon={FaSwatchbook} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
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
                label="รายละเอียด"
                placeholder="อธิบายรูปแบบสินค้า..."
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
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="สไตล์สินค้า"
        icon={FaSwatchbook}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
        headerActions={
          <>
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหายี่ห้อ, รุ่น, รายละเอียด..." />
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
