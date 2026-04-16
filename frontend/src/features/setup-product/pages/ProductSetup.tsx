import { useState } from 'react';
import {
  FaPlus,
  FaTrash,
  FaPencil,
  FaFileExport,
  FaPrint,
  FaChevronLeft,
  FaChevronRight,
  FaMagnifyingGlass,
  FaListUl,
} from 'react-icons/fa6';

export interface ProductSetupProps {
  categoryLabel: string;
}

interface ParameterItem {
  id: number;
  code: string;
  name: string;
  priceRange: string;
  status: 'active' | 'inactive';
  note?: string;
}

// Mock data - 5 items
const initialData: ParameterItem[] = [
  { id: 1, code: 'CAT-001', name: 'อุปกรณ์ไอที', priceRange: '1,500.00 - 50,000.00', status: 'active' },
  { id: 2, code: 'CAT-002', name: 'เฟอร์นิเจอร์', priceRange: '500.00 - 15,000.00', status: 'active' },
  { id: 3, code: 'CAT-003', name: 'เครื่องแต่งกาย', priceRange: '199.00 - 2,500.00', status: 'inactive' },
  { id: 4, code: 'CAT-004', name: 'อุปกรณ์กีฬา', priceRange: '350.00 - 8,000.00', status: 'active' },
  { id: 5, code: 'CAT-005', name: 'เครื่องใช้ไฟฟ้า', priceRange: '990.00 - 35,000.00', status: 'active' },
];

const ProductSetup = ({ categoryLabel }: ProductSetupProps) => {
  const [items, setItems] = useState<ParameterItem[]>(initialData);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    status: 'active' as 'active' | 'inactive',
    note: '',
  });

  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = () => {
    if (!formData.code || !formData.name) return;

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, code: formData.code, name: formData.name, status: formData.status, note: formData.note }
            : item
        )
      );
      setEditingId(null);
    } else {
      const newItem: ParameterItem = {
        id: Math.max(...items.map((i) => i.id), 0) + 1,
        code: formData.code,
        name: formData.name,
        priceRange: '0.00 - 0.00',
        status: formData.status,
        note: formData.note,
      };
      setItems((prev) => [...prev, newItem]);
    }

    resetForm();
  };

  const handleEdit = (item: ParameterItem) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      status: item.status,
      note: item.note || '',
    });
  };

  const handleDelete = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const resetForm = () => {
    setFormData({ code: '', name: '', status: 'active', note: '' });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Area */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{categoryLabel}</h2>
          <nav className="flex text-xs text-gray-400 gap-2 mt-1">
            <span>ตั้งค่าระบบ</span>
            <span>/</span>
            <span>หมวดสินค้า</span>
            <span>/</span>
            <span className="text-accent-500 font-semibold">ประเภทสินค้า</span>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="ค้นหาข้อมูล..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-100 border-transparent focus:bg-white focus:ring-2 focus:ring-accent-200 focus:border-accent-400 rounded-full text-sm w-64 transition-all outline-none border"
            />
            <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          </div>
          <button
            onClick={() => {
              resetForm();
              document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2"
          >
            <FaPlus className="w-4 h-4" />
            เพิ่มข้อมูลใหม่
          </button>
        </div>
      </div>

      {/* Form Section */}
      <section
        id="form-section"
        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
      >
        <div className="p-6 border-b border-gray-50 bg-gray-50/50">
          <h3 className="font-bold flex items-center gap-2">
            <FaPencil className="text-accent-500 w-4 h-4" />
            {editingId ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}
          </h3>
        </div>
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Code */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600">
                รหัสประเภทสินค้า <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData((prev) => ({ ...prev, code: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all"
                placeholder="เช่น CAT-001"
              />
            </div>

            {/* Name */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600">
                ชื่อประเภทสินค้า <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all"
                placeholder="เช่น เครื่องใช้ไฟฟ้า"
              />
            </div>

            {/* Status */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600">สถานะการใช้งาน</label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, status: e.target.value as 'active' | 'inactive' }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all bg-white cursor-pointer"
              >
                <option value="active">เปิดใช้งาน (Active)</option>
                <option value="inactive">ระงับการใช้งาน (Inactive)</option>
              </select>
            </div>

            {/* Note */}
            <div className="space-y-2 lg:col-span-3">
              <label className="text-sm font-semibold text-gray-600">
                หมายเหตุ / รายละเอียดเพิ่มเติม
              </label>
              <textarea
                rows={2}
                value={formData.note}
                onChange={(e) => setFormData((prev) => ({ ...prev, note: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all resize-none"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับประเภทสินค้านี้..."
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
              className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all"
            >
              {editingId ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
            </button>
          </div>
        </div>
      </section>

      {/* Data Table Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold flex items-center gap-2 text-gray-700">
            <FaListUl className="text-accent-500 w-4 h-4" />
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
                <th className="px-6 py-4 font-bold">รหัส</th>
                <th className="px-6 py-4 font-bold">ชื่อประเภทสินค้า</th>
                <th className="px-6 py-4 font-bold">ราคามาตรฐานเฉลี่ย</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-6 py-4 font-bold text-right">เครื่องมือ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                    ไม่พบข้อมูล
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-accent-50/30 transition-all group">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.code}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.name}</td>
                    <td className="px-6 py-4 text-gray-600">{item.priceRange}</td>
                    <td className="px-6 py-4 text-center">
                      {item.status === 'active' ? (
                        <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">
                          Active
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-xs font-bold">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => handleEdit(item)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100"
                        >
                          <FaPencil className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"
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
            แสดง 1 ถึง {filteredItems.length} จากทั้งหมด {filteredItems.length} รายการ
          </p>
          <div className="flex gap-2">
            <button className="w-8 h-8 rounded border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50 cursor-not-allowed text-gray-300">
              <FaChevronLeft className="w-3 h-3" />
            </button>
            <button className="w-8 h-8 rounded bg-accent-500 text-white flex items-center justify-center font-bold">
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

export default ProductSetup;
