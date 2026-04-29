import { FaSwatchbook } from 'react-icons/fa6';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import SetupTableSection from '../../shared/components/SetupTableSection';
import StatusBadge from '../../shared/components/StatusBadge';
import ActionButtons from '../../shared/components/ActionButtons';
import type { StyleItem, StyleFormData } from '../types';
import { STYLE_MOCK_DATA, STYLE_INITIAL_FORM } from '../mocks/style.mocks';

const StyleSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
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

      <SetupTableSection
        searchTerm={searchTerm} onSearchChange={setSearchTerm}
        searchPlaceholder="ค้นหายี่ห้อ, รุ่น, รายละเอียด..."
        pagination={pagination} colSpan={5}
        tableHeader={
          <tr>
            <th className="px-6 py-4 font-bold">ยี่ห้อ</th>
            <th className="px-6 py-4 font-bold">รุ่น</th>
            <th className="px-6 py-4 font-bold">รายละเอียด</th>
            <th className="px-6 py-4 font-bold text-center">สถานะ</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as StyleItem[]).map((item) => (
          <tr key={item.design_id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-6 py-4 text-gray-600 font-medium">{item.brand_name}</td>
            <td className="px-6 py-4 text-gray-600">{item.model_name}</td>
            <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{item.description || '-'}</td>
            <td className="px-6 py-4 text-center"><StatusBadge isActive={item.is_active} /></td>
            <td className="px-4 py-4 text-center">
              <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.design_id)} />
            </td>
          </tr>
        ))}
      </SetupTableSection>
    </div>
  );
};

export default StyleSetup;
