import { FaPalette } from 'react-icons/fa6';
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
import type { ColorItem, ColorFormData } from '../types';
import { COLOR_MOCK_DATA, COLOR_INITIAL_FORM } from '../mocks/color.mocks';

const ColorSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<ColorItem, ColorFormData>({
    initialData: COLOR_MOCK_DATA,
    initialForm: COLOR_INITIAL_FORM,
    searchFields: ['colorName', 'note'],
    toFormData: (item) => ({
      colorName: item.colorName,
      note: item.note ?? '',
      isActive: item.isActive !== false,
    }),
    toItem: (form, id) => ({ id, colorName: form.colorName, note: form.note, isActive: form.isActive }),
    validate: (form) => (!form.colorName ? 'กรุณากรอกชื่อสี' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบสีนี้?',
    entityLabel: 'สีสินค้า',
  });

  return (
    <div className="space-y-6">
      <SetupPageHeader title="สีสินค้า" subtitle="จัดการข้อมูลสีสินค้าที่ใช้ในระบบ" icon={FaPalette} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="ชื่อสี" placeholder="เช่น สีแดง" required
              value={formData.colorName}
              onChange={(v) => updateField('colorName', v as string)}
            />
            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับสีนี้..."
                value={formData.note} type="textarea" rows={2}
                onChange={(v) => updateField('note', v as string)}
              />
            </div>
          </div>
          <div className="mt-4">
            <IsActive value={formData.isActive} onChange={(v) => updateField('isActive', v)} />
          </div>
          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      <SetupTableSection
        searchTerm={searchTerm} onSearchChange={setSearchTerm}
        searchPlaceholder="ค้นหาชื่อสี, หมายเหตุ..."
        pagination={pagination} colSpan={4}
        tableHeader={
          <tr>
            <th className="px-6 py-4 font-bold">ชื่อสี</th>
            <th className="px-6 py-4 font-bold">หมายเหตุ</th>
            <th className="px-6 py-4 font-bold text-center">สถานะ</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as ColorItem[]).map((item) => (
          <tr key={item.id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-6 py-4 text-gray-600 font-medium">{item.colorName}</td>
            <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{item.note || '-'}</td>
            <td className="px-6 py-4 text-center"><StatusBadge isActive={item.isActive} /></td>
            <td className="px-4 py-4 text-center">
              <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.id)} />
            </td>
          </tr>
        ))}
      </SetupTableSection>
    </div>
  );
};

export default ColorSetup;
