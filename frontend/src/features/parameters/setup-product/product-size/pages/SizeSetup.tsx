import { FaRulerCombined } from 'react-icons/fa6';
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
import type { SizeItem, SizeFormData } from '../type';

const initialData: SizeItem[] = [
  { id: 1, size: '110',  note: 'รถจักรยานยนต์ขนาดเล็ก',       isActive: true },
  { id: 2, size: '125',  note: 'รถจักรยานยนต์ขนาดกลางเล็ก',   isActive: true },
  { id: 3, size: '150',  note: 'รถจักรยานยนต์ขนาดกลาง',       isActive: true },
  { id: 4, size: '250',  note: 'รถจักรยานยนต์ขนาดกลางใหญ่',   isActive: false },
  { id: 5, size: '500',  note: 'รถจักรยานยนต์ขนาดใหญ่',       isActive: true },
];

const INITIAL_FORM: SizeFormData = { size: '', note: '', isActive: true };

const SizeSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<SizeItem, SizeFormData>({
    initialData,
    initialForm: INITIAL_FORM,
    searchFields: ['size', 'note'],
    toFormData: (item) => ({
      size: item.size,
      note: item.note ?? '',
      isActive: item.isActive !== false,
    }),
    toItem: (form, id) => ({ id, size: form.size, note: form.note, isActive: form.isActive }),
    validate: (form) => (!form.size ? 'กรุณากรอกขนาด (ซีซี)' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบขนาดนี้?',
    entityLabel: 'ขนาดเครื่องยนต์',
  });

  return (
    <div className="space-y-6">
      <SetupPageHeader title="ขนาดเครื่องยนต์ (ซีซี)" subtitle="จัดการข้อมูลขนาดเครื่องยนต์ที่ใช้ในระบบ" icon={FaRulerCombined} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="ขนาด (ซีซี)" placeholder="เช่น 125" required
              value={formData.size}
              onChange={(v) => updateField('size', v as string)}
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
        searchPlaceholder="ค้นหาขนาด, หมายเหตุ..."
        pagination={pagination} colSpan={4}
        tableHeader={
          <tr>
            <th className="px-6 py-4 font-bold">ขนาด (ซีซี)</th>
            <th className="px-6 py-4 font-bold">หมายเหตุ</th>
            <th className="px-6 py-4 font-bold text-center">สถานะ</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as SizeItem[]).map((item) => (
          <tr key={item.id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-6 py-4 text-gray-600 font-medium">{item.size} ซีซี</td>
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

export default SizeSetup;
