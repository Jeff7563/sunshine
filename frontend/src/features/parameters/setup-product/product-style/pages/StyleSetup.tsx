import { FaSwatchbook } from 'react-icons/fa6';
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
import type { StyleItem, StyleFormData } from '../type';

const initialData: StyleItem[] = [
  { id: 1, brand: 'Honda',   model: 'CB150R',   styleName: 'Sport Black',  details: 'สไตล์สปอร์ตสีดำ',       note: '', stylePreviewUrl: '', backgroundPreviewUrl: '', isActive: true },
  { id: 2, brand: 'Honda',   model: 'PCX160',   styleName: 'City Silver',  details: 'สไตล์ซิตี้สีเงิน',      note: '', stylePreviewUrl: '', backgroundPreviewUrl: '', isActive: true },
  { id: 3, brand: 'Yamaha',  model: 'NMAX 155', styleName: 'Urban Blue',   details: 'สไตล์เออร์แบนสีน้ำเงิน', note: '', stylePreviewUrl: '', backgroundPreviewUrl: '', isActive: true },
  { id: 4, brand: 'Yamaha',  model: 'YZF-R3',   styleName: 'Racing Red',   details: 'สไตล์แข่งสีแดง',        note: '', stylePreviewUrl: '', backgroundPreviewUrl: '', isActive: true },
  { id: 5, brand: 'Suzuki',  model: 'GSX-R150', styleName: 'Classic White', details: 'สไตล์คลาสสิกสีขาว',   note: '', stylePreviewUrl: '', backgroundPreviewUrl: '', isActive: false },
];

const INITIAL_FORM: StyleFormData = {
  brand: '', model: '', styleName: '', details: '', note: '',
  stylePreviewUrl: '', backgroundPreviewUrl: '', isActive: true,
};

const StyleSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<StyleItem, StyleFormData>({
    initialData,
    initialForm: INITIAL_FORM,
    searchFields: ['brand', 'model', 'styleName', 'details', 'note'],
    toFormData: (item) => ({
      brand: item.brand,
      model: item.model,
      styleName: item.styleName,
      details: item.details ?? '',
      note: item.note ?? '',
      stylePreviewUrl: item.stylePreviewUrl ?? '',
      backgroundPreviewUrl: item.backgroundPreviewUrl ?? '',
      isActive: item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      brand: form.brand,
      model: form.model,
      styleName: form.styleName,
      details: form.details,
      note: form.note,
      stylePreviewUrl: form.stylePreviewUrl,
      backgroundPreviewUrl: form.backgroundPreviewUrl,
      isActive: form.isActive,
    }),
    validate: (form) => (!form.brand || !form.model || !form.styleName ? 'กรุณากรอกยี่ห้อ, รุ่น และชื่อสไตล์' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบสไตล์นี้?',
    entityLabel: 'สไตล์สินค้า',
  });

  return (
    <div className="space-y-6">
      <SetupPageHeader title="สไตล์สินค้า" subtitle="จัดการข้อมูลสไตล์ของสินค้าที่ใช้ในระบบ" icon={FaSwatchbook} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="ยี่ห้อ" placeholder="เช่น Honda" required
              value={formData.brand}
              onChange={(v) => updateField('brand', v as string)}
            />
            <FormInput
              label="รุ่น" placeholder="เช่น CB150R" required
              value={formData.model}
              onChange={(v) => updateField('model', v as string)}
            />
            <FormInput
              label="ชื่อสไตล์" placeholder="เช่น Sport Black" required
              value={formData.styleName}
              onChange={(v) => updateField('styleName', v as string)}
            />
            <FormInput
              label="รายละเอียด"
              placeholder="อธิบายสไตล์..."
              value={formData.details}
              onChange={(v) => updateField('details', v as string)}
            />
            <FormInput
              label="URL รูปตัวอย่างสไตล์"
              placeholder="https://..."
              value={formData.stylePreviewUrl}
              onChange={(v) => updateField('stylePreviewUrl', v as string)}
            />
            <FormInput
              label="URL รูปพื้นหลัง"
              placeholder="https://..."
              value={formData.backgroundPreviewUrl}
              onChange={(v) => updateField('backgroundPreviewUrl', v as string)}
            />
            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ"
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
        searchPlaceholder="ค้นหายี่ห้อ, รุ่น, สไตล์..."
        pagination={pagination} colSpan={8}
        tableHeader={
          <tr>
            <th className="px-6 py-4 font-bold">ยี่ห้อ</th>
            <th className="px-6 py-4 font-bold">รุ่น</th>
            <th className="px-6 py-4 font-bold">ชื่อสไตล์</th>
            <th className="px-6 py-4 font-bold">รายละเอียด</th>
            <th className="px-6 py-4 font-bold text-center">รูปสไตล์</th>
            <th className="px-6 py-4 font-bold text-center">รูปพื้นหลัง</th>
            <th className="px-6 py-4 font-bold text-center">สถานะ</th>
            <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
          </tr>
        }
      >
        {(pagination.pagedItems as StyleItem[]).map((item) => (
          <tr key={item.id} className="hover:bg-orange-50/30 transition-all">
            <td className="px-6 py-4 text-gray-600 font-medium">{item.brand}</td>
            <td className="px-6 py-4 text-gray-600">{item.model}</td>
            <td className="px-6 py-4 text-gray-600 font-medium">{item.styleName}</td>
            <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{item.details || '-'}</td>
            <td className="px-6 py-4 text-center">
              {item.stylePreviewUrl
                ? <img src={item.stylePreviewUrl} alt="style" className="h-10 w-16 object-cover rounded mx-auto" />
                : <span className="text-gray-400 text-xs">ไม่มีรูป</span>}
            </td>
            <td className="px-6 py-4 text-center">
              {item.backgroundPreviewUrl
                ? <img src={item.backgroundPreviewUrl} alt="bg" className="h-10 w-16 object-cover rounded mx-auto" />
                : <span className="text-gray-400 text-xs">ไม่มีรูป</span>}
            </td>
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

export default StyleSetup;
