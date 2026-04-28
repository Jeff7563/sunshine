import { FaFlag } from 'react-icons/fa6';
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
import type { StatusItem, StatusFormData } from '../type';

const initialData: StatusItem[] = [
  { id: 1, statusCode: 'STS-001', statusName: 'พร้อมจำหน่าย',       note: 'พาหนะพร้อมสำหรับการจำหน่าย',      isActive: true },
  { id: 2, statusCode: 'STS-002', statusName: 'อยู่ระหว่างซ่อมแซม', note: 'พาหนะอยู่ระหว่างการซ่อมแซม',      isActive: true },
  { id: 3, statusCode: 'STS-003', statusName: 'อยู่ระหว่างตรวจสอบ', note: 'พาหนะอยู่ระหว่างการตรวจสอบ',      isActive: true },
  { id: 4, statusCode: 'STS-004', statusName: 'ขายแล้ว',             note: 'พาหนะขายแล้วจำหน่าย',             isActive: true },
  { id: 5, statusCode: 'STS-005', statusName: 'ตัดออก',              note: 'พาหนะตัดออกจากระบบ',              isActive: false },
];

const INITIAL_FORM: StatusFormData = { statusCode: '', statusName: '', note: '', isActive: true };

const StatusSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<StatusItem, StatusFormData>({
    initialData,
    initialForm: INITIAL_FORM,
    searchFields: ['statusCode', 'statusName', 'note'],
    toFormData: (item) => ({
      statusCode: item.statusCode,
      statusName: item.statusName,
      note: item.note ?? '',
      isActive: item.isActive !== false,
    }),
    toItem: (form, id) => ({ id, statusCode: form.statusCode, statusName: form.statusName, note: form.note, isActive: form.isActive }),
    validate: (form) => (!form.statusCode || !form.statusName ? 'กรุณากรอกรหัสและชื่อสถานะ' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบสถานะนี้?',
    entityLabel: 'สถานะสินค้า',
  });

  return (
    <div className="space-y-6">
      <SetupPageHeader title="สถานะสินค้า" subtitle="จัดการข้อมูลสถานะสินค้าที่ใช้ในระบบ" icon={FaFlag} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="รหัสสถานะ" placeholder="เช่น STS-001" required
              value={formData.statusCode}
              onChange={(v) => updateField('statusCode', v as string)}
            />
            <FormInput
              label="ชื่อสถานะ" placeholder="เช่น พร้อมจำหน่าย" required
              value={formData.statusName}
              onChange={(v) => updateField('statusName', v as string)}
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
        searchPlaceholder="ค้นหารหัส, ชื่อสถานะ..."
        pagination={pagination} colSpan={5}
        tableHeader={
          <tr>
            <th className="px-6 py-4 font-bold">รหัสสถานะ</th>
            <th className="px-6 py-4 font-bold">ชื่อสถานะ</th>
            <th className="px-6 py-4 font-bold">หมายเหตุ</th>
            <th className="px-6 py-4 font-bold text-center">สถานะ</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as StatusItem[]).map((item) => (
          <tr key={item.id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-6 py-4 text-gray-600 font-mono text-sm">{item.statusCode}</td>
            <td className="px-6 py-4 text-gray-600 font-medium">{item.statusName}</td>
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

export default StatusSetup;
