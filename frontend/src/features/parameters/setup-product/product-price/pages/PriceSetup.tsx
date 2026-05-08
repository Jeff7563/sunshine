import { FaMoneyBillWave } from 'react-icons/fa6';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import ActionButtons from '../../shared/components/ActionButtons';
import LookupInput from '../../../../../components/LookupInput';
import SearchFilter from '../../../shared/components/SearchFilter';
import StatusBadge from '../../shared/components/StatusBadge';
import type { PriceItem, PriceFormData } from '../types';
import { PRICE_MOCK_DATA, PRICE_INITIAL_FORM } from '../mocks/price.mocks';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const formatPrice = (price: number) => new Intl.NumberFormat('th-TH').format(price);

const BRAND_LOOKUP_DATA = [
  { brand_id: 1, brand_name: 'HONDA' },
  { brand_id: 2, brand_name: 'YAMAHA' },
  { brand_id: 3, brand_name: 'SUZUKI' },
  { brand_id: 4, brand_name: 'KAWASAKI' },
];

const MODEL_LOOKUP_DATA = [
  { model_id: 1, model_name: 'WAVE' },
  { model_id: 2, model_name: 'FINO' },
  { model_id: 3, model_name: 'NMAX' },
  { model_id: 4, model_name: 'NINJA' },
  { model_id: 5, model_name: 'PCX' },
];

const DESIGN_LOOKUP_DATA = [
  { design_id: 1, design_name: 'STANDARD' },
  { design_id: 2, design_name: 'SPORT' },
];

const COLOR_LOOKUP_DATA = [
  { color_id: 1, color_name: 'ดำ' },
  { color_id: 2, color_name: 'แดง' },
  { color_id: 3, color_name: 'ขาว' },
  { color_id: 4, color_name: 'เทา' },
  { color_id: 7, color_name: 'น้ำเงิน' },
];

const SIZE_LOOKUP_DATA = [
  { size_id: 3, size_name: '110 CC' },
  { size_id: 4, size_name: '125 CC' },
  { size_id: 5, size_name: '150 CC' },
];

const toInputValue = (value: number) => (value ? String(value) : '');
const toNumberOrZero = (value: string) => (value ? Number(value) : 0);

const getDisplayValue = (
  value: number,
  data: Record<string, unknown>[],
  idKey: string,
  nameKey: string,
) => {
  if (!value) return '';
  const selected = data.find((item) => Number(item[idKey] ?? 0) === value);
  if (!selected) return String(value);
  return `${String(selected[idKey])} - ${String(selected[nameKey] ?? '')}`;
};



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
      id,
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

  const columns: ColumnDefinition<PriceItem>[] = [
    {
      header: 'Price Config ID',
      key: 'price_config_id',
      width: '12%',
    },
    {
      header: 'Condition',
      key: 'cond_name',
    },
    {
      header: 'Brand ID',
      key: 'brand_id',
    },
    {
      header: 'Model ID',
      key: 'model_id',
    },
    {
      header: 'Design ID',
      key: 'design_id',
    },
    {
      header: 'Color ID',
      key: 'color_id',
    },
    {
      header: 'Size ID',
      key: 'size_id',
    },
    {
      header: 'Cost Ex VAT',
      key: 'cost_exclude_vat',
      render: (item) => formatPrice(item.cost_exclude_vat),
    },
    {
      header: 'Sale Inc VAT',
      key: 'sale_include_vat',
      render: (item) => formatPrice(item.sale_include_vat),
    },
    {
      header: 'การใช้งาน',
      key: 'is_active',
      align: 'center',
      width: '150px',
      render: (item) => <StatusBadge isActive={item.is_active} />,
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '120px',
      render: (item) => (
        <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.price_config_id)} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader title="ราคามาตรฐาน" subtitle="จัดการข้อมูลราคามาตรฐานที่ใช้ในระบบ" icon={FaMoneyBillWave} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput label="ชื่อสภาพสินค้า" placeholder="เช่น ยานยนต์ใหม่" value={formData.cond_name} onChange={(v) => updateField('cond_name', v as string)} required />
            <LookupInput
              label="ยี่ห้อ"
              placeholder="เลือกยี่ห้อ"
              value={toInputValue(formData.brand_id)}
              displayValue={getDisplayValue(formData.brand_id, BRAND_LOOKUP_DATA, 'brand_id', 'brand_name')}
              onChange={(value) => updateField('brand_id', toNumberOrZero(value))}
              onSelect={(item) => updateField('brand_id', Number(item.brand_id ?? 0))}
              lookupColumns={[
                { key: 'brand_id', label: 'รหัสยี่ห้อ', width: '120px' },
                { key: 'brand_name', label: 'ชื่อยี่ห้อ' },
              ]}
              lookupData={BRAND_LOOKUP_DATA}
              lookupTitle="ค้นหายี่ห้อ"
            />
            <LookupInput
              label="รุ่น"
              placeholder="เลือกรุ่น"
              value={toInputValue(formData.model_id)}
              displayValue={getDisplayValue(formData.model_id, MODEL_LOOKUP_DATA, 'model_id', 'model_name')}
              onChange={(value) => updateField('model_id', toNumberOrZero(value))}
              onSelect={(item) => updateField('model_id', Number(item.model_id ?? 0))}
              lookupColumns={[
                { key: 'model_id', label: 'รหัสรุ่น', width: '120px' },
                { key: 'model_name', label: 'ชื่อรุ่น' },
              ]}
              lookupData={MODEL_LOOKUP_DATA}
              lookupTitle="ค้นหารุ่น"
            />
            <LookupInput
              label="แบบ"
              placeholder="เลือกแบบ"
              value={toInputValue(formData.design_id)}
              displayValue={getDisplayValue(formData.design_id, DESIGN_LOOKUP_DATA, 'design_id', 'design_name')}
              onChange={(value) => updateField('design_id', toNumberOrZero(value))}
              onSelect={(item) => updateField('design_id', Number(item.design_id ?? 0))}
              lookupColumns={[
                { key: 'design_id', label: 'รหัสแบบ', width: '120px' },
                { key: 'design_name', label: 'ชื่อแบบ' },
              ]}
              lookupData={DESIGN_LOOKUP_DATA}
              lookupTitle="ค้นหาแบบ"
            />
            <LookupInput
              label="สี"
              placeholder="เลือกสี"
              value={toInputValue(formData.color_id)}
              displayValue={getDisplayValue(formData.color_id, COLOR_LOOKUP_DATA, 'color_id', 'color_name')}
              onChange={(value) => updateField('color_id', toNumberOrZero(value))}
              onSelect={(item) => updateField('color_id', Number(item.color_id ?? 0))}
              lookupColumns={[
                { key: 'color_id', label: 'รหัสสี', width: '120px' },
                { key: 'color_name', label: 'ชื่อสี' },
              ]}
              lookupData={COLOR_LOOKUP_DATA}
              lookupTitle="ค้นหาสี"
            />
            <LookupInput
              label="ขนาด (ซีซี)"
              placeholder="เลือกขนาด"
              value={toInputValue(formData.size_id)}
              displayValue={getDisplayValue(formData.size_id, SIZE_LOOKUP_DATA, 'size_id', 'size_name')}
              onChange={(value) => updateField('size_id', toNumberOrZero(value))}
              onSelect={(item) => updateField('size_id', Number(item.size_id ?? 0))}
              lookupColumns={[
                { key: 'size_id', label: 'รหัสขนาด', width: '120px' },
                { key: 'size_name', label: 'ขนาด' },
              ]}
              lookupData={SIZE_LOOKUP_DATA}
              lookupTitle="ค้นหาขนาด"
            />
            <FormInput label="ราคาต้นทุนไม่รวมภาษี" type="number" value={formData.cost_exclude_vat} onChange={(v) => updateField('cost_exclude_vat', Number(v))} required />
            <FormInput label="ราคาขายรวมภาษี" type="number" value={formData.sale_include_vat} onChange={(v) => updateField('sale_include_vat', Number(v))} required />
            <div className="md:col-span-2 lg:col-span-3">
              <FormInput label="หมายเหตุ" placeholder="หมายเหตุ" value={formData.remark} type="textarea" rows={2} onChange={(v) => updateField('remark', v as string)} />
            </div>
          </div>

          <div className="mt-4">
            <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
          </div>
          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      <DashboardMainTable<PriceItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ราคามาตรฐาน"
        icon={FaMoneyBillWave}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา price_config_id, condition, brand, model..."
            />
            {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default PriceSetup;
