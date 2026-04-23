import { useState, useMemo } from 'react';
import {
  FaPencil,
  FaListUl,
  FaPlus,
} from 'react-icons/fa6';
import { TbEdit, TbTrash } from 'react-icons/tb';
import Swal from 'sweetalert2';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { Pagination, usePagination } from '../../../../../shared';

export interface ProductSetupProps {
  categoryLabel: string;
}

interface ParameterItem {
  id: number;
  code: string;
  name: string;
  note?: string;
  isActive?: boolean;
}

// Mock data - 5 items
const initialData: ParameterItem[] = [
  { id: 1, code: 'CAT-001', name: 'อุปกรณ์ไอที', note: 'หมายเหตุสำหรับอุปกรณ์ไอที', isActive: true },
  { id: 2, code: 'CAT-002', name: 'เฟอร์นิเจอร์', note: 'หมายเหตุสำหรับเฟอร์นิเจอร์', isActive: true },
  { id: 3, code: 'CAT-003', name: 'เครื่องแต่งกาย', note: 'หมายเหตุสำหรับเครื่องแต่งกาย', isActive: true },
  { id: 4, code: 'CAT-004', name: 'อุปกรณ์กีฬา', note: 'หมายเหตุสำหรับอุปกรณ์กีฬา', isActive: false },
  { id: 5, code: 'CAT-005', name: 'เครื่องใช้ไฟฟ้า', note: 'หมายเหตุสำหรับเครื่องใช้ไฟฟ้า', isActive: true },
];

const ProductSetup = ({ }: ProductSetupProps) => {
  const [items, setItems] = useState<ParameterItem[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['code', 'name', 'note'],
      }),
    [items, searchTerm]
  );

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  // Form state
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    note: '',
    isActive: true,
  });

  const handleSubmit = () => {
    if (!formData.code || !formData.name) return;

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, code: formData.code, name: formData.name, note: formData.note, isActive: formData.isActive }

            : item
        )
      );
      setEditingId(null);
    } else {
      const newItem: ParameterItem = {
        id: Math.max(...items.map((i) => i.id), 0) + 1,
        code: formData.code,
        name: formData.name,
        note: formData.note,
        isActive: formData.isActive,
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

  const handleEdit = (item: ParameterItem) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      note: item.note || '',
      isActive: item.isActive !== false,
    });
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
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
    setFormData({ code: '', name: '', note: '', isActive: true });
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
      <section
        id="form-section"
        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
      >
        <div className="p-6 border-b border-gray-50 bg-gray-50/50">
          <h3 className="font-bold flex items-center gap-2">
            <FaPencil className="text-orangeUKH w-4 h-4" />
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
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orangeUKH focus:ring-4 focus:ring-orangeUKH/10 outline-none transition-all"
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
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orangeUKH focus:ring-4 focus:ring-orangeUKH/10 outline-none transition-all"
                placeholder="เช่น เครื่องใช้ไฟฟ้า"
              />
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
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orangeUKH focus:ring-4 focus:ring-orangeUKH/10 outline-none transition-all resize-none"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับประเภทสินค้านี้..."
              />
            </div>
          </div>

          {/* Status Toggle */}
          <div className="mt-5 flex items-center gap-3">
            <span className="text-sm font-semibold text-gray-600">สถานะการใช้งาน</span>
            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                formData.isActive ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  formData.isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`text-sm font-medium ${
              formData.isActive ? 'text-green-600' : 'text-gray-400'
            }`}>
              {formData.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
            </span>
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
        </div>
      </section>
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
              placeholder="ค้นหารหัส, ชื่อประเภท, หมายเหตุ..."
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">รหัส</th>
                <th className="px-6 py-4 font-bold">ชื่อประเภทสินค้า</th>
                <th className="px-6 py-4 font-bold">หมายเหตุ</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                pagination.pagedItems.map((item) => (
                  <tr key={item.id} className=" transition-all group">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.code}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.name}</td>
                    <td className="px-6 py-4 text-gray-600">{item.note}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {item.isActive !== false ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                      </span>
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
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          startItem={pagination.startItem}
          endItem={pagination.endItem}
          pageNumbers={pagination.pageNumbers}
          onPageChange={pagination.setCurrentPage}
          onPrev={pagination.goPrev}
          onNext={pagination.goNext}
        />
      </section>
    </div>
  );
};

export default ProductSetup;
