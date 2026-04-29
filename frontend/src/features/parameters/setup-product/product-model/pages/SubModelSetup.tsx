import { FaSitemap } from 'react-icons/fa6';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import ModelLookup from '../../shared/components/ModelLookup';
import IsActive from '../../../shared/components/IsActive';
import { MOCK_BRANDS } from '../../shared/mockData';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import SetupTableSection from '../../shared/components/SetupTableSection';
import StatusBadge from '../../shared/components/StatusBadge';
import ActionButtons from '../../shared/components/ActionButtons';
import type { ModelItem, ModelFormData } from '../types';

import { MAIN_MODEL_MOCK_DATA, SUB_MODEL_MOCK_DATA, MODEL_INITIAL_FORM } from '../mocks/model.mocks';

const brandLookupData = MOCK_BRANDS.map((brand) => ({ value: brand }));

const SubModelSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<ModelItem, ModelFormData>({
    initialData: SUB_MODEL_MOCK_DATA,
    initialForm: MODEL_INITIAL_FORM,
    searchFields: ['modelCode', 'modelName', 'brand', 'note'],
    toFormData: (item) => ({
      modelCode: item.modelCode,
      modelName: item.modelName,
      brand: item.brand,
      note: item.note ?? '',
      isActive: item.isActive !== false,
      parentModel: item.parentModel || null,
    }),
    toItem: (form, id) => ({
      id,
      modelCode: form.modelCode,
      modelName: form.modelName,
      brand: form.brand,
      note: form.note,
      isActive: form.isActive,
      parentModel: form.parentModel,
    }),
    validate: (form) => (
      !form.modelCode || !form.modelName || !form.brand || !form.parentModel
        ? 'กรุณากรอกรหัส, ชื่อรุ่น, ยี่ห้อ และเลือกรุ่นสินค้าหลัก'
        : null
    ),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบรุ่นสินค้าย่อยนี้?',
    entityLabel: 'รุ่นสินค้าย่อย',
  });

  return (
    <div className="space-y-6">
      <SetupPageHeader title="รุ่นสินค้าย่อย" subtitle="จัดการข้อมูลรุ่นสินค้าย่อยที่ใช้ในระบบ" icon={FaSitemap} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="รหัสรุ่นสินค้าย่อย" placeholder="เช่น SUB-001-1" required
              value={formData.modelCode}
              onChange={(v) => updateField('modelCode', v as string)}
            />
            <FormInput
              label="ชื่อรุ่นสินค้าย่อย" placeholder="เช่น CB150R Standard" required
              value={formData.modelName}
              onChange={(v) => updateField('modelName', v as string)}
            />
            <ModelLookup
              label="ยี่ห้อสินค้า" placeholder="เลือกยี่ห้อ..." modalTitle="เลือกยี่ห้อสินค้า" required
              displayFormat={(item) => String(item?.value || '')}
              data={brandLookupData}
              columns={[{ key: 'value', label: 'ยี่ห้อ' }]}
              value={brandLookupData.find((item) => item.value === formData.brand)}
              onSelect={(item) => updateField('brand', item.value)}
              onClear={() => updateField('brand', '')}
            />
            <ModelLookup
              label="รุ่นสินค้าหลัก" placeholder="เลือกรุ่นสินค้าหลัก..." modalTitle="เลือกรุ่นสินค้าหลัก" required
              displayFormat={(item) => `${item.modelName} (${item.modelCode})`}
              data={MAIN_MODEL_MOCK_DATA as unknown as Record<string, unknown>[]}
              columns={[
                { key: 'modelCode', label: 'รหัสรุ่น', width: '30%' },
                { key: 'modelName', label: 'ชื่อรุ่น', width: '40%' },
                { key: 'brand', label: 'ยี่ห้อ', width: '30%' },
              ]}
              value={formData.parentModel as unknown as Record<string, unknown> | null}
              onSelect={(item) => updateField('parentModel', item as unknown as ModelItem)}
              onClear={() => updateField('parentModel', null)}
            />
            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับรุ่นสินค้าย่อยนี้..."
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
        searchPlaceholder="ค้นหารหัส, ชื่อรุ่น, ยี่ห้อ, หมายเหตุ..."
        pagination={pagination} colSpan={7}
        tableHeader={
          <tr>
            <th className="px-6 py-4 font-bold">รหัสรุ่น</th>
            <th className="px-6 py-4 font-bold">ชื่อรุ่นสินค้าย่อย</th>
            <th className="px-6 py-4 font-bold">รุ่นสินค้าหลัก</th>
            <th className="px-6 py-4 font-bold">ยี่ห้อ</th>
            <th className="px-6 py-4 font-bold">หมายเหตุ</th>
            <th className="px-6 py-4 font-bold text-center">สถานะ</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as ModelItem[]).map((item) => (
          <tr key={item.id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-6 py-4 font-medium text-gray-900">{item.modelCode}</td>
            <td className="px-6 py-4 text-gray-600 font-medium">{item.modelName}</td>
            <td className="px-6 py-4 text-gray-600">
              {item.parentModel ? (
                <span className="bg-orange-50 px-2 py-0.5 rounded text-xs font-medium text-orange-600">
                  {item.parentModel.modelName}
                </span>
              ) : (
                <span className="text-gray-400">-</span>
              )}
            </td>
            <td className="px-6 py-4 text-gray-600">{item.brand}</td>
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

export default SubModelSetup;
