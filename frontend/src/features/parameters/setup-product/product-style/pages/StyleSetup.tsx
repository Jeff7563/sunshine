import { useState, useMemo } from 'react';
import {  FaPencil, FaChevronLeft, FaChevronRight, FaListUl, FaPlus } from 'react-icons/fa6';
import { TbEdit, TbTrash } from 'react-icons/tb';
import Swal from 'sweetalert2';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import SearchableDropdown from '../../shared/components/SearchableDropdown';
import ImageUpload from '../../shared/components/ImageUpload';
import { MOCK_BRANDS, MOCK_MODELS } from '../../shared/mockData';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { StyleItem, StyleFormData } from '../type';

// Mock data - 5 style items
const initialData: StyleItem[] = [
  {
    id: 1,
    brand: 'Honda',
    model: 'CB150R',
    styleName: 'Sport Black',
    details: 'แบบสปอร์ตสีดำ เน้นความแข็งแรง',
    note: 'ยอดนิยม',
  },
  {
    id: 2,
    brand: 'Yamaha',
    model: 'NMAX',
    styleName: 'Premium',
    details: 'แบบพรีเมียมหรูหรา',
    note: '',
  },
  {
    id: 3,
    brand: 'Kawasaki',
    model: 'Ninja 300',
    styleName: 'Racing Green',
    details: 'แบบสปอร์ตสีเขียวแข่ง',
    note: 'สินค้าใหม่',
  },
  {
    id: 4,
    brand: 'Suzuki',
    model: 'GSX-R150',
    styleName: 'Blue Edition',
    details: 'แบบสปอร์ตสีฟ้า',
    note: '',
  },
  {
    id: 5,
    brand: 'Ducati',
    model: 'Monster',
    styleName: 'Classic Red',
    details: 'แบบเน็กเก็ดสีแดงคลาสสิก',
    note: '',
  },
];

const StyleSetup = () => {
  const [items, setItems] = useState<StyleItem[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['brand', 'model', 'styleName', 'details', 'note'],
      }),
    [items, searchTerm]
  );

  // Form state
  const [formData, setFormData] = useState<StyleFormData>({
    brand: '',
    model: '',
    styleName: '',
    details: '',
    note: '',
  });

  const handleSubmit = () => {
    if (!formData.brand || !formData.model || !formData.styleName) return;

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
              ...item,
              brand: formData.brand,
              model: formData.model,
              styleName: formData.styleName,
              details: formData.details,
              note: formData.note,
              styleImage: formData.styleImage,
              stylePreviewUrl: formData.stylePreviewUrl,
              backgroundImage: formData.backgroundImage,
              backgroundPreviewUrl: formData.backgroundPreviewUrl,
            }
            : item
        )
      );
      setEditingId(null);
    } else {
      const newItem: StyleItem = {
        id: Math.max(...items.map((i) => i.id), 0) + 1,
        brand: formData.brand,
        model: formData.model,
        styleName: formData.styleName,
        details: formData.details,
        note: formData.note,
        styleImage: formData.styleImage,
        stylePreviewUrl: formData.stylePreviewUrl,
        backgroundImage: formData.backgroundImage,
        backgroundPreviewUrl: formData.backgroundPreviewUrl,
      };
      setItems((prev) => [...prev, newItem]);
    }

    Swal.fire({
      icon: 'success',
      title: editingId ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      text: editingId ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
      confirmButtonColor: '#f97316',
    });

    resetForm();
  };

  const handleEdit = (item: StyleItem) => {
    setEditingId(item.id);
    setFormData({
      brand: item.brand,
      model: item.model,
      styleName: item.styleName,
      details: item.details || '',
      note: item.note || '',
      styleImage: item.styleImage,
      stylePreviewUrl: item.stylePreviewUrl,
      backgroundImage: item.backgroundImage,
      backgroundPreviewUrl: item.backgroundPreviewUrl,
    });
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณแน่ใจหรือไม่ที่จะลบแบบสินค้านี้?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
    }).then((result) => {
      if (result.isConfirmed) {
        setItems((prev) => prev.filter((item) => item.id !== id));
        Swal.fire({
          icon: 'success',
          title: 'ลบสำเร็จ',
          text: 'ข้อมูลถูกลบเรียบร้อยแล้ว',
          confirmButtonColor: '#f97316',
        });
      }
    });
  };

  const resetForm = () => {
    setFormData({ brand: '', model: '', styleName: '', details: '', note: '' });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">


      {!showForm && !editingId && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            <FaPlus className="w-3 h-3" />
            เพิ่มข้อมูล
          </button>
        </div>
      )}

      {/* Form Section */}
      {(showForm || editingId !== null) && (
      <FormSection
        id="form-section"
        title={editingId ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}
        icon={FaPencil}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Brand Dropdown */}
          <SearchableDropdown
            label="ชื่อยี่ห้อสินค้า"
            placeholder="เลือกยี่ห้อ..."
            options={MOCK_BRANDS}
            value={formData.brand}
            onChange={(value) => setFormData((prev) => ({ ...prev, brand: value }))}
            required
          />

          {/* Model Dropdown */}
          <SearchableDropdown
            label="ชื่อรุ่นสินค้า"
            placeholder="เลือกรุ่น..."
            options={MOCK_MODELS}
            value={formData.model}
            onChange={(value) => setFormData((prev) => ({ ...prev, model: value }))}
            required
          />

          {/* Style Name */}
          <FormInput
            label="ชื่อแบบสินค้า"
            placeholder="เช่น Sport Black"
            value={formData.styleName}
            onChange={(value) => setFormData((prev) => ({ ...prev, styleName: value as string }))}
            required
          />

          {/* Details */}
          <div className="lg:col-span-3">
            <FormInput
              label="รายละเอียด"
              placeholder="ระบุรายละเอียดของแบบสินค้า..."
              value={formData.details}
              onChange={(value) => setFormData((prev) => ({ ...prev, details: value as string }))}
              type="textarea"
              rows={2}
            />
          </div>

          {/* Style Image */}
          <div>
            <ImageUpload
              label="รูปแบบสินค้า"
              value={formData.styleImage}
              previewUrl={formData.stylePreviewUrl}
              onChange={(file, previewUrl) =>
                setFormData((prev) => ({ ...prev, styleImage: file, stylePreviewUrl: previewUrl }))
              }
              accept="image/*"
              maxSizeMB={5}
            />
          </div>

          {/* Background Image */}
          <div className="md:col-span-2">
            <ImageUpload
              label="รูปพื้นหลังแบบ"
              value={formData.backgroundImage}
              previewUrl={formData.backgroundPreviewUrl}
              onChange={(file, previewUrl) =>
                setFormData((prev) => ({
                  ...prev,
                  backgroundImage: file,
                  backgroundPreviewUrl: previewUrl,
                }))
              }
              accept="image/*"
              maxSizeMB={5}
            />
          </div>

          {/* Note */}
          <div className="lg:col-span-3">
            <FormInput
              label="หมายเหตุ / รายละเอียดเพิ่มเติม"
              placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับแบบสินค้านี้..."
              value={formData.note}
              onChange={(value) => setFormData((prev) => ({ ...prev, note: value as string }))}
              type="textarea"
              rows={2}
            />
          </div>
        </div>

        <div className="mt-8 flex items-center justify-end gap-3 border-t pt-6">
          <button
            onClick={resetForm}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all"
          >
            ยกเลิก
          </button>
          <button
            onClick={handleSubmit}
            className="bg-orangeUKH text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all"
          >
            {editingId ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
          </button>
        </div>
      </FormSection>
      )}

      {/* Data Table Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between gap-4">
          <h3 className="font-bold flex items-center gap-2 text-gray-700">
            <FaListUl className="text-orangeUKH w-4 h-4" />
            รายการข้อมูลที่บันทึกแล้ว
          </h3>
          <div className="w-80">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหายี่ห้อ, รุ่น, ชื่อสไตล์, หมายเหตุ..."
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">ยี่ห้อ</th>
                <th className="px-6 py-4 font-bold">รุ่น</th>
                <th className="px-6 py-4 font-bold">ชื่อแบบสินค้า</th>
                <th className="px-6 py-4 font-bold">รายละเอียด</th>
                <th className="px-6 py-4 font-bold">รูปแบบ</th>
                <th className="px-6 py-4 font-bold">พื้นหลัง</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-400">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-orangeUKH/20/30 transition-all group">
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.brand}</td>
                    <td className="px-6 py-4 text-gray-600">{item.model}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.styleName}</td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">
                      {item.details || '-'}
                    </td>
                    <td className="px-6 py-4">
                      {item.stylePreviewUrl ? (
                        <img
                          src={item.stylePreviewUrl}
                          alt={item.styleName}
                          className="w-12 h-12 object-cover rounded-lg"
                        />
                      ) : (
                        <span className="text-gray-400 text-xs">ไม่มีรูป</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {item.backgroundPreviewUrl ? (
                        <img
                          src={item.backgroundPreviewUrl}
                          alt="Background"
                          className="w-12 h-12 object-cover rounded-lg"
                        />
                      ) : (
                        <span className="text-gray-400 text-xs">ไม่มีรูป</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 rounded-lg text-primary-600 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                          title="แก้ไข"
                        >
                          <TbEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
                          title="ลบ"
                        >
                          <TbTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <p>
            แสดง 1 ถึง {filteredItems.length} จากทั้งหมด {filteredItems.length} รายการ
          </p>
          <div className="flex gap-2">
            <button className="w-8 h-8 rounded border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50 cursor-not-allowed text-gray-300">
              <FaChevronLeft className="w-3 h-3" />
            </button>
            <button className="w-8 h-8 rounded bg-orangeUKH text-white flex items-center justify-center font-bold">
              1
            </button>
            <button className="w-8 h-8 rounded border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50">
              <FaChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default StyleSetup;
