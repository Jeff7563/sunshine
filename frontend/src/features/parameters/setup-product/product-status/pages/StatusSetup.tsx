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
import type { StatusItem, StatusFormData } from '../types';
import { STATUS_MOCK_DATA, STATUS_INITIAL_FORM } from '../mocks/status.mocks';

const StatusSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<StatusItem, StatusFormData>({
    initialData: STATUS_MOCK_DATA,
    initialForm: STATUS_INITIAL_FORM,
    idField: 'status_id',
    searchFields: ['status_id', 'status_name', 'warehouse_id'],
    toFormData: (item) => ({
      status_name: item.status_name,
      warehouse_id: item.warehouse_id,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      status_id: id,
      status_name: form.status_name,
      warehouse_id: form.warehouse_id,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.status_name || !form.warehouse_id ? 'กรุณากรอกชื่อสถานะ และ Warehouse ID' : null),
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
              label="ชื่อสถานะ" placeholder="เช่น พร้อมจำหน่าย" required
              value={formData.status_name}
              onChange={(v) => updateField('status_name', v as string)}
            />
            <FormInput
              label="Warehouse ID" placeholder="เช่น 1" required type="number"
              value={formData.warehouse_id}
              onChange={(v) => updateField('warehouse_id', Number(v))}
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
        searchPlaceholder="ค้นหา status_id, ชื่อสถานะ, warehouse_id..."
        pagination={pagination} colSpan={5}
        tableHeader={
          <tr>
            <th className="px-6 py-4 font-bold">Status ID</th>
            <th className="px-6 py-4 font-bold">ชื่อสถานะ</th>
            <th className="px-6 py-4 font-bold">Warehouse ID</th>
            <th className="px-6 py-4 font-bold text-center">สถานะ</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as StatusItem[]).map((item) => (
          <tr key={item.status_id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-6 py-4 text-gray-600 font-mono text-sm">{item.status_id}</td>
            <td className="px-6 py-4 text-gray-600 font-medium">{item.status_name}</td>
            <td className="px-6 py-4 text-gray-600">{item.warehouse_id}</td>
            <td className="px-6 py-4 text-center"><StatusBadge isActive={item.is_active} /></td>
            <td className="px-4 py-4 text-center">
              <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.status_id)} />
            </td>
          </tr>
        ))}
      </SetupTableSection>
    </div>
  );
};

export default StatusSetup;
