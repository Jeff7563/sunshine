import { FaSitemap } from 'react-icons/fa6';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import ModelLookup from '../../shared/components/ModelLookup';
import IsActive from '../../../shared/components/IsActive';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import SetupTableSection from '../../shared/components/SetupTableSection';
import StatusBadge from '../../shared/components/StatusBadge';
import ActionButtons from '../../shared/components/ActionButtons';
import type { SubModelItem, SubModelFormData } from '../types';
import {
  MAIN_MODEL_MOCK_DATA,
  SUB_MODEL_MOCK_DATA,
  SUB_MODEL_INITIAL_FORM,
} from '../mocks/model.mocks';

const SubModelSetup = () => {
  const {
    editingId,
    showForm,
    setShowForm,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<SubModelItem, SubModelFormData>({
    initialData: SUB_MODEL_MOCK_DATA,
    initialForm: SUB_MODEL_INITIAL_FORM,
    idField: 'sub_model_id',
    searchFields: ['sub_model_id', 'sub_model_name', 'model_id', 'remark'],
    toFormData: (item) => ({
      sub_model_name: item.sub_model_name,
      model_id: item.model_id,
      remark: item.remark ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      sub_model_id: id,
      sub_model_name: form.sub_model_name,
      model_id: form.model_id,
      model_name: MAIN_MODEL_MOCK_DATA.find((m) => m.model_id === form.model_id)?.model_name,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.sub_model_name || !form.model_id ? 'กรุณากรอกชื่อรุ่นย่อย และเลือกรุ่นหลัก' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบรุ่นสินค้าย่อยนี้?',
    entityLabel: 'รุ่นสินค้าย่อย',
  });

  return (
    <div className="space-y-6">
      <SetupPageHeader title="รุ่นสินค้าย่อย" subtitle="จัดการข้อมูลรุ่นสินค้าย่อยที่ใช้ในระบบ" icon={FaSitemap} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="ชื่อรุ่นสินค้าย่อย"
              placeholder="เช่น CB150R Standard"
              value={formData.sub_model_name}
              onChange={(v) => updateField('sub_model_name', v as string)}
              required
            />
            <ModelLookup
              label="รุ่นสินค้าหลัก"
              placeholder="เลือกรุ่นสินค้าหลัก..."
              modalTitle="เลือกรุ่นสินค้าหลัก"
              required
              displayFormat={(item) => `${String(item.model_name)} (ID: ${String(item.model_id)})`}
              data={MAIN_MODEL_MOCK_DATA as unknown as Record<string, unknown>[]}
              columns={[
                { key: 'model_id', label: 'Model ID', width: '25%' },
                { key: 'model_name', label: 'Model Name', width: '45%' },
                { key: 'brand_id', label: 'Brand ID', width: '30%' },
              ]}
              value={(MAIN_MODEL_MOCK_DATA.find((m) => m.model_id === formData.model_id) || null) as unknown as Record<string, unknown> | null}
              onSelect={(item) => updateField('model_id', Number((item as Record<string, unknown>).model_id) as number)}
              onClear={() => updateField('model_id', 0)}
            />
            <div className="md:col-span-2">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับรุ่นสินค้าย่อยนี้..."
                value={formData.remark}
                type="textarea"
                rows={2}
                onChange={(v) => updateField('remark', v as string)}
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
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="ค้นหา sub_model_id, ชื่อรุ่นย่อย, model_id..."
        pagination={pagination}
        colSpan={6}
        tableHeader={
          <tr>
            <th className="px-6 py-4 font-bold">Sub Model ID</th>
            <th className="px-6 py-4 font-bold">Sub Model Name</th>
            <th className="px-6 py-4 font-bold">Model ID</th>
            <th className="px-6 py-4 font-bold">Remark</th>
            <th className="px-6 py-4 font-bold text-center">สถานะ</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as SubModelItem[]).map((item) => (
          <tr key={item.sub_model_id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-6 py-4 font-medium text-gray-900">{item.sub_model_id}</td>
            <td className="px-6 py-4 text-gray-600 font-medium">{item.sub_model_name}</td>
            <td className="px-6 py-4 text-gray-600">{item.model_id}</td>
            <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{item.remark || '-'}</td>
            <td className="px-6 py-4 text-center"><StatusBadge isActive={item.is_active} /></td>
            <td className="px-4 py-4 text-center">
              <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.sub_model_id)} />
            </td>
          </tr>
        ))}
      </SetupTableSection>
    </div>
  );
};

export default SubModelSetup;
