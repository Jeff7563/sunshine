import { useState } from 'react';
import { FaTrash, FaPencil, FaFileExport, FaPrint, FaChevronLeft, FaChevronRight, FaListUl } from 'react-icons/fa6';
import Swal from 'sweetalert2';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import SearchableDropdown from '../../shared/components/SearchableDropdown';
import { MOCK_BRANDS } from '../../shared/mockData';
import type { ModelItem, ModelFormData } from '../type';

// Mock data - 5 model items
const initialData: ModelItem[] = [
  {
    id: 1,
    modelCode: 'MDL-001',
    modelName: 'CB150R',
    brand: 'Honda',
    note: 'รถจักรยานยนต์แนวสปอร์ต',
  },
  {
    id: 2,
    modelCode: 'MDL-002',
    modelName: 'NMAX',
    brand: 'Yamaha',
    note: 'รถจักรยานยนต์สกู๊ตเตอร์',
  },
  {
    id: 3,
    modelCode: 'MDL-003',
    modelName: 'Ninja 300',
    brand: 'Kawasaki',
    note: 'รถจักรยานยนต์แนวสปอร์ต',
  },
  {
    id: 4,
    modelCode: 'MDL-004',
    modelName: 'GSX-R150',
    brand: 'Suzuki',
    note: 'รถจักรยานยนต์แนวสปอร์ต',
  },
  {
    id: 5,
    modelCode: 'MDL-005',
    modelName: 'Monster',
    brand: 'Ducati',
    note: 'รถจักรยานยนต์แนวเน็กเก็ด',
  },
];

const ModelSetup = () => {
  const [items, setItems] = useState<ModelItem[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form state
  const [formData, setFormData] = useState<ModelFormData>({
    modelCode: '',
    modelName: '',
    brand: '',
    note: '',
  });

  const handleSubmit = () => {
    if (!formData.modelCode || !formData.modelName || !formData.brand) return;

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
              ...item,
              modelCode: formData.modelCode,
              modelName: formData.modelName,
              brand: formData.brand,
              note: formData.note,
            }
            : item
        )
      );
      setEditingId(null);
    } else {
      const newItem: ModelItem = {
        id: Math.max(...items.map((i) => i.id), 0) + 1,
        modelCode: formData.modelCode,
        modelName: formData.modelName,
        brand: formData.brand,
        note: formData.note,
      };
      setItems((prev) => [...prev, newItem]);
    }

    resetForm();
  };

  const handleEdit = (item: ModelItem) => {
    setEditingId(item.id);
    setFormData({
      modelCode: item.modelCode,
      modelName: item.modelName,
      brand: item.brand,
      note: item.note || '',
    });
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณแน่ใจหรือไม่ที่จะลบรุ่นสินค้านี้?',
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
    setFormData({ modelCode: '', modelName: '', brand: '', note: '' });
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
          {/* Model Code */}
          <FormInput
            label="รหัสรุ่นสินค้า"
            placeholder="เช่น MDL-001"
            value={formData.modelCode}
            onChange={(value) => setFormData((prev) => ({ ...prev, modelCode: value as string }))}
            required
          />

          {/* Model Name */}
          <FormInput
            label="ชื่อรุ่นสินค้า"
            placeholder="เช่น CB150R"
            value={formData.modelName}
            onChange={(value) => setFormData((prev) => ({ ...prev, modelName: value as string }))}
            required
          />

          {/* Brand Dropdown */}
          <SearchableDropdown
            label="ยี่ห้อสินค้า"
            placeholder="เลือกยี่ห้อ..."
            options={MOCK_BRANDS}
            value={formData.brand}
            onChange={(value) => setFormData((prev) => ({ ...prev, brand: value }))}
            required
          />

          {/* Note */}
          <div className="lg:col-span-3">
            <FormInput
              label="หมายเหตุ / รายละเอียดเพิ่มเติม"
              placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับรุ่นสินค้านี้..."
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
                <th className="px-6 py-4 font-bold">รหัสรุ่น</th>
                <th className="px-6 py-4 font-bold">ชื่อรุ่นสินค้า</th>
                <th className="px-6 py-4 font-bold">ยี่ห้อ</th>
                <th className="px-6 py-4 font-bold">หมายเหตุ</th>
                <th className="px-6 py-4 font-bold text-right">เครื่องมือ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                    ไม่พบข้อมูล
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-orangeUKH/20/30 transition-all group">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.modelCode}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.modelName}</td>
                    <td className="px-6 py-4 text-gray-600">{item.brand}</td>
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

export default ModelSetup;
