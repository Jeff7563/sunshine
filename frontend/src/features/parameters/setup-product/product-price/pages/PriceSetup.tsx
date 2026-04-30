import { FaMoneyBillWave } from 'react-icons/fa6';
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
import type { PriceItem, PriceFormData } from '../types';
import { PRICE_MOCK_DATA, PRICE_INITIAL_FORM } from '../mocks/price.mocks';

const formatPrice = (price: number) => new Intl.NumberFormat('th-TH').format(price);

const PriceSetup = () => {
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
  } = useSetupCrud<PriceItem, PriceFormData>({
    initialData: PRICE_MOCK_DATA,
    initialForm: PRICE_INITIAL_FORM,
    idField: 'price_config_id',
    searchFields: ['price_config_id', 'cond_name', 'brand_id', 'model_id', 'design_id', 'color_id', 'size_id', 'remark'],
    toFormData: (item) => ({
      cond_name: item.cond_name,
      brand_id: item.brand_id,
      model_id: item.model_id,
      design_id: item.design_id,
      color_id: item.color_id,
      size_id: item.size_id,
      cost_exclude_vat: item.cost_exclude_vat,
      sale_include_vat: item.sale_include_vat,
      remark: item.remark ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      price_config_id: id,
      cond_name: form.cond_name,
      brand_id: form.brand_id,
      model_id: form.model_id,
      design_id: form.design_id,
      color_id: form.color_id,
      size_id: form.size_id,
      cost_exclude_vat: form.cost_exclude_vat,
      sale_include_vat: form.sale_include_vat,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (
      !form.cond_name || !form.brand_id || !form.model_id || !form.design_id || !form.color_id || !form.size_id || !form.cost_exclude_vat || !form.sale_include_vat
        ? 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด'
        : null
    ),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบราคามาตรฐานนี้?',
    entityLabel: 'ราคามาตรฐาน',
  });

  return (
    <div className="space-y-6">
      <SetupPageHeader title="ราคามาตรฐาน" subtitle="จัดการข้อมูลราคามาตรฐานที่ใช้ในระบบ" icon={FaMoneyBillWave} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput label="Condition Name" placeholder="เช่น ยานยนต์ใหม่" value={formData.cond_name} onChange={(v) => updateField('cond_name', v as string)} required />
            <FormInput label="Brand ID" type="number" value={formData.brand_id} onChange={(v) => updateField('brand_id', Number(v))} required />
            <FormInput label="Model ID" type="number" value={formData.model_id} onChange={(v) => updateField('model_id', Number(v))} required />
            <FormInput label="Design ID" type="number" value={formData.design_id} onChange={(v) => updateField('design_id', Number(v))} required />
            <FormInput label="Color ID" type="number" value={formData.color_id} onChange={(v) => updateField('color_id', Number(v))} required />
            <FormInput label="Size ID" type="number" value={formData.size_id} onChange={(v) => updateField('size_id', Number(v))} required />
            <FormInput label="Cost Exclude VAT" type="number" value={formData.cost_exclude_vat} onChange={(v) => updateField('cost_exclude_vat', Number(v))} required />
            <FormInput label="Sale Include VAT" type="number" value={formData.sale_include_vat} onChange={(v) => updateField('sale_include_vat', Number(v))} required />
            <div className="md:col-span-2 lg:col-span-3">
              <FormInput label="Remark" placeholder="หมายเหตุ" value={formData.remark} type="textarea" rows={2} onChange={(v) => updateField('remark', v as string)} />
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
        searchPlaceholder="ค้นหา price_config_id, condition, brand, model..."
        pagination={pagination}
        colSpan={11}
        tableHeader={
          <tr>
            <th className="px-4 py-4 font-bold">Price Config ID</th>
            <th className="px-4 py-4 font-bold">Condition</th>
            <th className="px-4 py-4 font-bold">Brand ID</th>
            <th className="px-4 py-4 font-bold">Model ID</th>
            <th className="px-4 py-4 font-bold">Design ID</th>
            <th className="px-4 py-4 font-bold">Color ID</th>
            <th className="px-4 py-4 font-bold">Size ID</th>
            <th className="px-4 py-4 font-bold">Cost Ex VAT</th>
            <th className="px-4 py-4 font-bold">Sale Inc VAT</th>
            <th className="px-4 py-4 font-bold text-center">การใช้งาน</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as PriceItem[]).map((item) => (
          <tr key={item.price_config_id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-4 py-4 text-gray-700 font-medium">{item.price_config_id}</td>
            <td className="px-4 py-4 text-gray-600">{item.cond_name}</td>
            <td className="px-4 py-4 text-gray-600">{item.brand_id}</td>
            <td className="px-4 py-4 text-gray-600">{item.model_id}</td>
            <td className="px-4 py-4 text-gray-600">{item.design_id}</td>
            <td className="px-4 py-4 text-gray-600">{item.color_id}</td>
            <td className="px-4 py-4 text-gray-600">{item.size_id}</td>
            <td className="px-4 py-4 text-gray-600">{formatPrice(item.cost_exclude_vat)}</td>
            <td className="px-4 py-4 text-gray-700 font-medium">{formatPrice(item.sale_include_vat)}</td>
            <td className="px-4 py-4 text-center"><StatusBadge isActive={item.is_active} /></td>
            <td className="px-4 py-4 text-center">
              <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.price_config_id)} />
            </td>
          </tr>
        ))}
      </SetupTableSection>
    </div>
  );
};

export default PriceSetup;
