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
import type { ConditionItem, ConditionFormData } from '../type';

const initialData: ConditionItem[] = [
  { id: 1, condCode: 'CON-001', condName: 'ยานยนต์ใหม่',        note: 'สภาพยานยนต์ใหม่เอี่ยมออกจากโรงงาน',    isActive: true },
  { id: 2, condCode: 'CON-002', condName: 'สภาพดีมาก',          note: 'ใช้งานน้อย สภาพใกล้เคียงใหม่',           isActive: true },
  { id: 3, condCode: 'CON-003', condName: 'สภาพดี',              note: 'ใช้งานปกติ ไม่มีรอยสำคัญ',              isActive: true },
  { id: 4, condCode: 'CON-004', condName: 'สภาพพอใช้',           note: 'มีรอยการใช้งานบ้าง ยังใช้งานได้ดี',     isActive: true },
  { id: 5, condCode: 'CON-005', condName: 'สภาพต้องซ่อมแซม',    note: 'ต้องการการซ่อมแซมก่อนใช้งาน',          isActive: false },
];

const INITIAL_FORM: ConditionFormData = { condCode: '', condName: '', note: '', isActive: true };

const ConditionsSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<ConditionItem, ConditionFormData>({
    initialData,
    initialForm: INITIAL_FORM,
    searchFields: ['condCode', 'condName', 'note'],
    toFormData: (item) => ({
      condCode: item.condCode,
      condName: item.condName,
      note: item.note ?? '',
      isActive: item.isActive !== false,
    }),
    toItem: (form, id) => ({ id, condCode: form.condCode, condName: form.condName, note: form.note, isActive: form.isActive }),
    validate: (form) => (!form.condCode || !form.condName ? 'กรุณากรอกรหัสและชื่อสภาพพาหนะ' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบสภาพพาหนะนี้?',
    entityLabel: 'สภาพพาหนะ',
  });

  return (
    <div className="space-y-6">
      <SetupPageHeader title="สภาพพาหนะ" subtitle="จัดการข้อมูลสภาพพาหนะที่ใช้ในระบบ" icon={FaShieldHalved} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="รหัสสภาพ" placeholder="เช่น CON-001" required
              value={formData.condCode}
              onChange={(v) => updateField('condCode', v as string)}
            />
            <FormInput
              label="ชื่อสภาพพาหนะ" placeholder="เช่น สภาพดีมาก" required
              value={formData.condName}
              onChange={(v) => updateField('condName', v as string)}
            />
            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติม..."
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
        searchPlaceholder="ค้นหารหัส, ชื่อสภาพ..."
        pagination={pagination} colSpan={5}
        tableHeader={
          <tr>
            <th className="px-6 py-4 font-bold">รหัสสภาพ</th>
            <th className="px-6 py-4 font-bold">ชื่อสภาพพาหนะ</th>
            <th className="px-6 py-4 font-bold">หมายเหตุ</th>
            <th className="px-6 py-4 font-bold text-center">สถานะ</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as ConditionItem[]).map((item) => (
          <tr key={item.id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-6 py-4 text-gray-600 font-mono text-sm">{item.condCode}</td>
            <td className="px-6 py-4 text-gray-600 font-medium">{item.condName}</td>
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

export default ConditionsSetup;
