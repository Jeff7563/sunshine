import { FaShieldHalved } from 'react-icons/fa6';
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
import type { ConditionItem, ConditionFormData } from '../types';
import { CONDITION_MOCK_DATA, CONDITION_INITIAL_FORM } from '../mocks/conditions.mocks';

const ConditionsSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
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
    toItem: (form, id) => ({ cond_id: id, cond_name: form.cond_name, isActive: form.is_active, is_active: form.is_active }),
    validate: (form) => (!form.cond_name ? 'กรุณากรอกชื่อสภาพพาหนะ' : null),
    idField: 'cond_id',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบสภาพพาหนะนี้?',
    entityLabel: 'สภาพพาหนะ',
  });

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

      <SetupTableSection
        searchTerm={searchTerm} onSearchChange={setSearchTerm}
        searchPlaceholder="ค้นหา Cond ID, ชื่อสภาพพาหนะ..."
        pagination={pagination} colSpan={4}
        tableHeader={
          <tr>
            <th className="px-6 py-4 font-bold">Cond ID</th>
            <th className="px-6 py-4 font-bold">ชื่อสภาพพาหนะ</th>
            <th className="px-6 py-4 font-bold text-center">สถานะ</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as ConditionItem[]).map((item) => (
          <tr key={item.cond_id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-6 py-4 font-medium text-gray-900">{item.cond_id}</td>
            <td className="px-6 py-4 text-gray-600 font-medium">{item.cond_name}</td>
            <td className="px-6 py-4 text-center"><StatusBadge isActive={item.is_active} /></td>
            <td className="px-4 py-4 text-center">
              <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.cond_id)} />
            </td>
          </tr>
        ))}
      </SetupTableSection>
    </div>
  );
};

export default ConditionsSetup;
