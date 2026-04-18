import { useState } from 'react';
import { FaTrash, FaPencil, FaFileExport, FaPrint, FaChevronLeft, FaChevronRight, FaListUl } from 'react-icons/fa6';
import Swal from 'sweetalert2';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import ImageUpload from '../../shared/components/ImageUpload';
import type { ColorItem, ColorFormData } from '../type';

// Mock data - 5 color items
const initialData: ColorItem[] = [
  {
    id: 1,
    colorName: 'สีแดง',
    note: 'สีแดงเข้มดูโดดเด่น',
  },
  {
    id: 2,
    colorName: 'สีดำ',
    note: 'สีดำคลาสสิก',
  },
  {
    id: 3,
    colorName: 'สีขาว',
    note: 'สีขาวสะอาดตา',
  },
  {
    id: 4,
    colorName: 'สีฟ้า',
    note: 'สีฟ้าสดใส',
  },
  {
    id: 5,
    colorName: 'สีเขียว',
    note: 'สีเขียวสบายตา',
  },
];

const ColorSetup = () => {
  const [items, setItems] = useState<ColorItem[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form state
  const [formData, setFormData] = useState<ColorFormData>({
    colorName: '',
    note: '',
  });

  const handleSubmit = () => {
    if (!formData.colorName) return;

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                colorName: formData.colorName,
                note: formData.note,
                colorImage: formData.colorImage,
                colorPreviewUrl: formData.colorPreviewUrl,
              }
            : item
        )
      );
      setEditingId(null);
    } else {
      const newItem: ColorItem = {
        id: Math.max(...items.map((i) => i.id), 0) + 1,
        colorName: formData.colorName,
        note: formData.note,
        colorImage: formData.colorImage,
        colorPreviewUrl: formData.colorPreviewUrl,
      };
      setItems((prev) => [...prev, newItem]);
    }

    resetForm();
  };

  const handleEdit = (item: ColorItem) => {
    setEditingId(item.id);
    setFormData({
      colorName: item.colorName,
      note: item.note || '',
      colorImage: item.colorImage,
      colorPreviewUrl: item.colorPreviewUrl,
    });
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณแน่ใจหรือไม่ที่จะลบสีนี้?',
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
    setFormData({ colorName: '', note: '' });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      

      {/* Form Section */}
      <FormSection
        id="form-section"
        title={editingId ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}
        icon={FaPencil}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Color Name */}
          <FormInput
            label="ชื่อสี"
            placeholder="เช่น สีแดง"
            value={formData.colorName}
            onChange={(value) => setFormData((prev) => ({ ...prev, colorName: value as string }))}
            required
          />

          {/* Color Image */}
          <div className="md:col-span-2">
            <ImageUpload
              label="รูปภาพสี"
              value={formData.colorImage}
              previewUrl={formData.colorPreviewUrl}
              onChange={(file, previewUrl) =>
                setFormData((prev) => ({ ...prev, colorImage: file, colorPreviewUrl: previewUrl }))
              }
              accept="image/*"
              maxSizeMB={5}
            />
          </div>

          {/* Note */}
          <div className="lg:col-span-3">
            <FormInput
              label="หมายเหตุ / รายละเอียดเพิ่มเติม"
              placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับสีนี้..."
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

      {/* Data Table Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold flex items-center gap-2 text-gray-700">
            <FaListUl className="text-orangeUKH w-4 h-4" />
            รายการข้อมูลที่บันทึกแล้ว
          </h3>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 transition-all">
              <FaFileExport className="w-4 h-4" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 transition-all">
              <FaPrint className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">ชื่อสี</th>
                <th className="px-6 py-4 font-bold">รูปภาพ</th>
                <th className="px-6 py-4 font-bold">หมายเหตุ</th>
                <th className="px-6 py-4 font-bold text-right">เครื่องมือ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                    ไม่พบข้อมูล
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-orangeUKH/20/30 transition-all group">
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.colorName}</td>
                    <td className="px-6 py-4">
                      {item.colorPreviewUrl ? (
                        <img
                          src={item.colorPreviewUrl}
                          alt={item.colorName}
                          className="w-12 h-12 object-cover rounded-lg"
                        />
                      ) : (
                        <span className="text-gray-400 text-xs">ไม่มีรูป</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">
                      {item.note || '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => handleEdit(item)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100"
                          title="แก้ไข"
                        >
                          <FaPencil className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"
                          title="ลบ"
                        >
                          <FaTrash className="w-3 h-3" />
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
            แสดง 1 ถึง {items.length} จากทั้งหมด {items.length} รายการ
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

export default ColorSetup;
