import { FaMoneyBillWave } from 'react-icons/fa6';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import ModelLookup from '../../shared/components/ModelLookup';
import { MOCK_BRANDS, MOCK_MODELS, MOCK_STYLES, MOCK_COLORS, MOCK_SIZES } from '../../shared/mockData';
import IsActive from '../../../shared/components/IsActive';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import SetupTableSection from '../../shared/components/SetupTableSection';
import StatusBadge from '../../shared/components/StatusBadge';
import ActionButtons from '../../shared/components/ActionButtons';
import type { PriceItem, PriceFormData } from '../type';

const brandLookupData = MOCK_BRANDS.map((value) => ({ value }));
const modelLookupData = MOCK_MODELS.map((value) => ({ value }));
const styleLookupData = MOCK_STYLES.map((value) => ({ value }));
const colorLookupData = MOCK_COLORS.map((value) => ({ value }));
const sizeLookupData  = MOCK_SIZES.map((value) => ({ value }));

const initialData: PriceItem[] = [
  { id: 1, productStatus: 'new', brand: 'Honda',    model: 'CB150R',    style: 'Sport',   details: 'รุ่นปี 2024', color: 'Red',   size: '150', costPrice: 45000,  retailPrice: 65000,  note: 'ยอดนิยม', isActive: true },
  { id: 2, productStatus: 'new', brand: 'Yamaha',   model: 'NMAX',      style: 'Scooter', details: 'รุ่นปี 2024', color: 'Black', size: '155', costPrice: 50000,  retailPrice: 75000,  note: '',        isActive: true },
  { id: 3, productStatus: 'new', brand: 'Kawasaki', model: 'Ninja 300', style: 'Sport',   details: 'รุ่นปี 2024', color: 'Green', size: '300', costPrice: 120000, retailPrice: 150000, note: '',        isActive: true },
  { id: 4, productStatus: 'old', brand: 'Suzuki',   model: 'GSX-R150',  style: 'Sport',   details: 'รุ่นปี 2023', color: 'Blue',  size: '150', costPrice: 40000,  retailPrice: 55000,  note: 'รุ่นเก่า', isActive: false },
  { id: 5, productStatus: 'new', brand: 'Honda',    model: 'PCX',       style: 'Scooter', details: 'รุ่นปี 2024', color: 'White', size: '160', costPrice: 55000,  retailPrice: 80000,  note: '',        isActive: true },
];

const INITIAL_FORM: PriceFormData = {
  productStatus: 'new', brand: '', model: '', style: '', details: '',
  color: '', size: '', costPrice: 0, retailPrice: 0, note: '', isActive: true,
};

const formatPrice = (price: number) => new Intl.NumberFormat('th-TH').format(price);

const PriceSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<PriceItem, PriceFormData>({
    initialData,
    initialForm: INITIAL_FORM,
    searchFields: ['brand', 'model', 'style', 'color', 'size', 'details', 'note'],
    toFormData: (item) => ({
      productStatus: item.productStatus,
      brand: item.brand,
      model: item.model,
      style: item.style,
      details: item.details ?? '',
      color: item.color,
      size: item.size,
      costPrice: item.costPrice,
      retailPrice: item.retailPrice,
      note: item.note ?? '',
      isActive: item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      productStatus: form.productStatus,
      brand: form.brand,
      model: form.model,
      style: form.style,
      details: form.details,
      color: form.color,
      size: form.size,
      costPrice: form.costPrice,
      retailPrice: form.retailPrice,
      note: form.note,
      isActive: form.isActive,
    }),
    validate: (form) => (
      !form.brand || !form.model || !form.style || !form.color || !form.size || !form.costPrice || !form.retailPrice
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Basic Info */}
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h4 className="text-sm font-semibold mb-3">ข้อมูลทั่วไป</h4>
              <div className="flex items-center gap-4 mb-3">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio" name="productStatus" value="new"
                    checked={formData.productStatus === 'new'}
                    onChange={() => updateField('productStatus', 'new')}
                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">ใหม่</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio" name="productStatus" value="old"
                    checked={formData.productStatus === 'old'}
                    onChange={() => updateField('productStatus', 'old')}
                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">เก่า</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <ModelLookup
                  label="ยี่ห้อ" placeholder="เลือกยี่ห้อ..." modalTitle="เลือกยี่ห้อ" required
                  displayFormat={(item) => String(item?.value || '')}
                  data={brandLookupData} columns={[{ key: 'value', label: 'ยี่ห้อ' }]}
                  value={brandLookupData.find((item) => item.value === formData.brand)}
                  onSelect={(item) => updateField('brand', item.value)}
                  onClear={() => updateField('brand', '')}
                />
                <ModelLookup
                  label="รุ่น" placeholder="เลือกรุ่น..." modalTitle="เลือกรุ่น" required
                  displayFormat={(item) => String(item?.value || '')}
                  data={modelLookupData} columns={[{ key: 'value', label: 'รุ่น' }]}
                  value={modelLookupData.find((item) => item.value === formData.model)}
                  onSelect={(item) => updateField('model', item.value)}
                  onClear={() => updateField('model', '')}
                />
                <ModelLookup
                  label="แบบ" placeholder="เลือกแบบ..." modalTitle="เลือกแบบ" required
                  displayFormat={(item) => String(item?.value || '')}
                  data={styleLookupData} columns={[{ key: 'value', label: 'แบบ' }]}
                  value={styleLookupData.find((item) => item.value === formData.style)}
                  onSelect={(item) => updateField('style', item.value)}
                  onClear={() => updateField('style', '')}
                />
              </div>
            </div>

            {/* Details & Specs */}
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h4 className="text-sm font-semibold mb-3">สเปค / รายละเอียด</h4>
              <FormInput
                label="รายละเอียด" placeholder="ระบุรายละเอียดเพิ่มเติม..."
                value={formData.details} type="textarea" rows={2}
                onChange={(v) => updateField('details', v as string)}
              />
              <div className="grid grid-cols-2 gap-3 mt-3">
                <ModelLookup
                  label="สี" placeholder="เลือกสี..." modalTitle="เลือกสี" required
                  displayFormat={(item) => String(item?.value || '')}
                  data={colorLookupData} columns={[{ key: 'value', label: 'สี' }]}
                  value={colorLookupData.find((item) => item.value === formData.color)}
                  onSelect={(item) => updateField('color', item.value)}
                  onClear={() => updateField('color', '')}
                />
                <ModelLookup
                  label="ขนาด (ซีซี)" placeholder="เลือกขนาด..." modalTitle="เลือกขนาด (ซีซี)" required
                  displayFormat={(item) => String(item?.value || '')}
                  data={sizeLookupData} columns={[{ key: 'value', label: 'ขนาด (ซีซี)' }]}
                  value={sizeLookupData.find((item) => item.value === formData.size)}
                  onSelect={(item) => updateField('size', item.value)}
                  onClear={() => updateField('size', '')}
                />
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h4 className="text-sm font-semibold mb-3">ราคา</h4>
              <div className="grid grid-cols-2 gap-3">
                <FormInput
                  label="ราคาต้นทุนไม่รวมภาษี" placeholder="0.00" required
                  value={formData.costPrice} type="number"
                  onChange={(v) => updateField('costPrice', v as number)}
                />
                <FormInput
                  label="ราคาขายหน้าร้านรวมภาษี" placeholder="0.00" required
                  value={formData.retailPrice} type="number"
                  onChange={(v) => updateField('retailPrice', v as number)}
                />
              </div>
            </div>

            {/* Notes */}
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h4 className="text-sm font-semibold mb-3">หมายเหตุ</h4>
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับราคานี้..."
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
        searchPlaceholder="ค้นหายี่ห้อ, รุ่น, สไตล์, สี, ขนาด..."
        pagination={pagination} colSpan={11}
        tableHeader={
          <tr>
            <th className="px-4 py-4 font-bold">สถานะ</th>
            <th className="px-4 py-4 font-bold">ยี่ห้อ</th>
            <th className="px-4 py-4 font-bold">รุ่น</th>
            <th className="px-4 py-4 font-bold">แบบ</th>
            <th className="px-4 py-4 font-bold">สี</th>
            <th className="px-4 py-4 font-bold">ขนาด</th>
            <th className="px-4 py-4 font-bold">ต้นทุน</th>
            <th className="px-4 py-4 font-bold">ขายหน้าร้าน</th>
            <th className="px-4 py-4 font-bold">รูป</th>
            <th className="px-4 py-4 font-bold text-center">การใช้งาน</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as PriceItem[]).map((item) => (
          <tr key={item.id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-4 py-4">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${item.productStatus === 'new' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                {item.productStatus === 'new' ? 'ใหม่' : 'เก่า'}
              </span>
            </td>
            <td className="px-4 py-4 text-gray-600 font-medium">{item.brand}</td>
            <td className="px-4 py-4 text-gray-600">{item.model}</td>
            <td className="px-4 py-4 text-gray-600">{item.style}</td>
            <td className="px-4 py-4 text-gray-600">{item.color}</td>
            <td className="px-4 py-4 text-gray-600">{item.size}</td>
            <td className="px-4 py-4 text-gray-600">{formatPrice(item.costPrice)}</td>
            <td className="px-4 py-4 text-gray-600 font-medium">{formatPrice(item.retailPrice)}</td>
            <td className="px-4 py-4">
              {item.carPreviewUrl ? (
                <img src={item.carPreviewUrl} alt="Car" className="w-12 h-12 object-cover rounded-lg" />
              ) : (
                <span className="text-gray-400 text-xs">ไม่มีรูป</span>
              )}
            </td>
            <td className="px-4 py-4 text-center"><StatusBadge isActive={item.isActive} /></td>
            <td className="px-4 py-4 text-center">
              <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.id)} />
            </td>
          </tr>
        ))}
      </SetupTableSection>
    </div>
  );
};

export default PriceSetup;
