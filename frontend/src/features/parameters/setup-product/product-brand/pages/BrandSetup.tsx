import { FaPencil } from 'react-icons/fa6';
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
import type { BrandItem, BrandFormData } from '../types';
import { BRAND_MOCK_DATA, BRAND_INITIAL_FORM } from '../mocks/brand.mocks';

// ─── Component ────────────────────────────────────────────────────────────────

const BrandSetup = () => {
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
  } = useSetupCrud<BrandItem, BrandFormData>({
    initialData: BRAND_MOCK_DATA,
    initialForm: BRAND_INITIAL_FORM,
    searchFields: ['brandCode', 'brandName', 'note'],
    toFormData: (item) => ({
      brandCode: item.brandCode,
      brandName: item.brandName,
      note: item.note ?? '',
      isActive: item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      brandCode: form.brandCode,
      brandName: form.brandName,
      note: form.note,
      isActive: form.isActive,
    }),
    validate: (form) => {
      if (!form.brandCode || !form.brandName) return 'กรุณากรอกรหัสยี่ห้อ และชื่อยี่ห้อสินค้า';
      return null;
    },
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบยี่ห้อสินค้านี้?',
    entityLabel: 'ยี่ห้อสินค้า',
  });

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ยี่ห้อสินค้า"
        subtitle="จัดการข้อมูลยี่ห้อสินค้าที่ใช้ในระบบ"
        icon={FaPencil}
      />

      {!showForm && editingId === null && (
        <SetupAddButton onClick={() => setShowForm(true)} />
      )}

      {/* Form */}
      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}
          icon={FaPencil}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="รหัสยี่ห้อสินค้า"
              placeholder="เช่น BRD-001"
              value={formData.brandCode}
              onChange={(v) => updateField('brandCode', v as string)}
              required
            />
            <FormInput
              label="ชื่อยี่ห้อสินค้า"
              placeholder="เช่น Honda"
              value={formData.brandName}
              onChange={(v) => updateField('brandName', v as string)}
              required
            />
            <div className="md:col-span-2">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับยี่ห้อสินค้านี้..."
                value={formData.note}
                onChange={(v) => updateField('note', v as string)}
                type="textarea"
                rows={2}
              />
            </div>
          </div>

          <div className="mt-4">
            <IsActive
              value={formData.isActive}
              onChange={(v) => updateField('isActive', v)}
            />
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      {/* Data table */}
      <SetupTableSection
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="ค้นหารหัส, ชื่อยี่ห้อ, หมายเหตุ..."
        pagination={pagination}
        colSpan={5}
        tableHeader={
          <tr>
            <th className="px-6 py-4 font-bold">รหัสยี่ห้อ</th>
            <th className="px-6 py-4 font-bold">ชื่อยี่ห้อสินค้า</th>
            <th className="px-6 py-4 font-bold">หมายเหตุ</th>
            <th className="px-6 py-4 font-bold text-center">สถานะ</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as BrandItem[]).map((item) => (
          <tr key={item.id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-6 py-4 font-medium text-gray-900">{item.brandCode}</td>
            <td className="px-6 py-4 text-gray-600 font-medium">{item.brandName}</td>
            <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{item.note || '-'}</td>
            <td className="px-6 py-4 text-center">
              <StatusBadge isActive={item.isActive} />
            </td>
            <td className="px-4 py-4 text-center">
              <ActionButtons
                onEdit={() => handleEdit(item)}
                onDelete={() => handleDelete(item.id)}
              />
            </td>
          </tr>
        ))}
      </SetupTableSection>
    </div>
  );
};

export default BrandSetup;
