import { FaRulerCombined } from 'react-icons/fa6';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import SetupTableSection from '../../shared/components/SetupTableSection';
import ActionButtons from '../../shared/components/ActionButtons';
import type { SizeItem, SizeFormData } from '../types';
import { SIZE_MOCK_DATA, SIZE_INITIAL_FORM } from '../mocks/size.mocks';

const SizeSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<SizeItem, SizeFormData>({
    initialData: SIZE_MOCK_DATA,
    initialForm: SIZE_INITIAL_FORM,
    idField: 'size_id',
    searchFields: ['size_id', 'size_cc', 'remark'],
    toFormData: (item) => ({
      size_cc: item.size_cc,
      remark: item.remark ?? '',
    }),
    toItem: (form, id) => ({ size_id: id, size_cc: form.size_cc, remark: form.remark }),
    validate: (form) => (!form.size_cc ? 'กรุณากรอกขนาด (ซีซี)' : null),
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
              value={formData.size_cc}
              onChange={(v) => updateField('size_cc', v as string)}
            />
            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติม..."
                value={formData.remark} type="textarea" rows={2}
                onChange={(v) => updateField('remark', v as string)}
              />
            </div>
          </div>
          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      <SetupTableSection
        searchTerm={searchTerm} onSearchChange={setSearchTerm}
        searchPlaceholder="ค้นหา size_id, size_cc, หมายเหตุ..."
        pagination={pagination} colSpan={4}
        tableHeader={
          <tr>
            <th className="px-6 py-4 font-bold">Size ID</th>
            <th className="px-6 py-4 font-bold">ขนาด (ซีซี)</th>
            <th className="px-6 py-4 font-bold">หมายเหตุ</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as SizeItem[]).map((item) => (
          <tr key={item.size_id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-6 py-4 text-gray-700 font-medium">{item.size_id}</td>
            <td className="px-6 py-4 text-gray-600 font-medium">{item.size_cc} ซีซี</td>
            <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{item.remark || '-'}</td>
            <td className="px-4 py-4 text-center">
              <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.size_id)} />
            </td>
          </tr>
        ))}
      </SetupTableSection>
    </div>
  );
};

export default SizeSetup;
