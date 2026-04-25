import { useState, useMemo } from 'react';
import { FaPencil, FaListUl, FaPlus } from 'react-icons/fa6';
import { TbEdit, TbTrash } from 'react-icons/tb';
import Swal from 'sweetalert2';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { Pagination, usePagination } from '../../../../../shared';
import type { GradeItem, GradeFormData } from '../type';
import IsActive from '../../../shared/components/IsActive';

// Mock data - 5 grade items
const initialData: GradeItem[] = [
  {
    id: 1,
    gradeCode: 'GRD-001',
    gradeName: 'เกรด A',
    vehicleDirection: 'inbound',
    description: 'พาหนะมีคุณภาพดีเยี่ยม',
    isActive: true,
  },
  {
    id: 2,
    gradeCode: 'GRD-002',
    gradeName: 'เกรด B',
    vehicleDirection: 'outbound',
    description: 'พาหนะมีคุณภาพดี',
    isActive: true,
  },
  {
    id: 3,
    gradeCode: 'GRD-003',
    gradeName: 'เกรด C',
    vehicleDirection: 'inbound',
    description: 'พาหนะมีคุณภาพปานกลาง',
    isActive: true,
  },
  {
    id: 4,
    gradeCode: 'GRD-004',
    gradeName: 'เกรด D',
    vehicleDirection: 'outbound',
    description: 'พาหนะมีคุณภาพน้อย',
    isActive: true,
  },
  {
    id: 5,
    gradeCode: 'GRD-005',
    gradeName: 'เกรด E',
    vehicleDirection: 'inbound',
    description: 'พาหนะมีคุณภาพต่ำมาก',
    isActive: false,
  },
];

const GradesSetup = () => {
  const [items, setItems] = useState<GradeItem[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [vehicleDirectionFilter, setVehicleDirectionFilter] = useState<'all' | 'inbound' | 'outbound'>('all');

  const filteredItems = useMemo(
    () => {
      const searchedItems = filterItems({
        items,
        searchTerm,
        searchFields: ['gradeCode', 'gradeName', 'description'],
      });

      if (vehicleDirectionFilter === 'all') {
        return searchedItems;
      }

      return searchedItems.filter((item) => item.vehicleDirection === vehicleDirectionFilter);
    },
    [items, searchTerm, vehicleDirectionFilter]
  );

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm, vehicleDirectionFilter],
  });

  // Form state
  const [formData, setFormData] = useState<GradeFormData>({
    gradeCode: '',
    gradeName: '',
    vehicleDirection: 'inbound',
    description: '',
    isActive: true,
  });

  const handleSubmit = () => {
    if (!formData.gradeCode || !formData.gradeName) return;

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
              ...item,
              gradeCode: formData.gradeCode,
              gradeName: formData.gradeName,
              vehicleDirection: formData.vehicleDirection,
              description: formData.description,
              isActive: formData.isActive,
            }
            : item
        )
      );
      setEditingId(null);
    } else {
      const newItem: GradeItem = {
        id: Math.max(...items.map((i) => i.id), 0) + 1,
        gradeCode: formData.gradeCode,
        gradeName: formData.gradeName,
        vehicleDirection: formData.vehicleDirection,
        description: formData.description,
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

  const handleEdit = (item: GradeItem) => {
    setEditingId(item.id);
    setFormData({
      gradeCode: item.gradeCode,
      gradeName: item.gradeName,
      vehicleDirection: item.vehicleDirection || 'inbound',
      description: item.description || '',
      isActive: item.isActive !== false,
    });
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณแน่ใจหรือไม่ที่จะลบเกรดพาหนะนี้?',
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
    setFormData({ gradeCode: '', gradeName: '', vehicleDirection: 'inbound', description: '', isActive: true });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-700 flex items-center gap-2">
          <FaPencil className="text-orangeUKH w-5 h-5" />
          เกรดสินค้า
        </h2>
        <p className="text-gray-500 mt-1">จัดการข้อมูลเกรดสินค้าที่ใช้ในระบบ</p>
      </div>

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

          <div className="md:col-span-2 space-y-1.5 mb-4">
            <label className="block text-sm font-medium text-gray-700">ประเภทรถ</label>
            <div className="flex items-center gap-8">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="vehicleDirection"
                  value="inbound"
                  checked={formData.vehicleDirection === 'inbound'}
                  onChange={(e) => setFormData((prev) => ({ ...prev, vehicleDirection: e.target.value as 'inbound' | 'outbound' }))}
                  className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                />
                <span className="text-sm text-gray-700">รถขาเข้า</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="vehicleDirection"
                  value="outbound"
                  checked={formData.vehicleDirection === 'outbound'}
                  onChange={(e) => setFormData((prev) => ({ ...prev, vehicleDirection: e.target.value as 'inbound' | 'outbound' }))}
                  className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                />
                <span className="text-sm text-gray-700">รถขาออก</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ">
            {/* Grade Code */}
            <FormInput
              label="รหัสเกรดพาหนะ"
              placeholder="เช่น GRD-001"
              value={formData.gradeCode}
              onChange={(value) => setFormData((prev) => ({ ...prev, gradeCode: value as string }))}
              required
            />

            {/* Grade Name */}
            <FormInput
              label="ชื่อเกรดพาหนะ"
              placeholder="เช่น เกรด A"
              value={formData.gradeName}
              onChange={(value) => setFormData((prev) => ({ ...prev, gradeName: value as string }))}
              required
            />



            {/* Description */}
            <div className="md:col-span-2">
              <FormInput
                label="รายละเอียด / คำอธิบาย"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับเกรดพาหนะนี้..."
                value={formData.description}
                onChange={(value) => setFormData((prev) => ({ ...prev, description: value as string }))}
                type="textarea"
                rows={2}
              />
            </div>
          </div>

          {/* Status Toggle */}
          <div className='mt-4'>
            <IsActive value={formData.isActive} onChange={(v) => setFormData((prev) => ({ ...prev, isActive: v }))} />
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t pt-5">
            <button
              onClick={resetForm}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-all"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleSubmit}
              className="bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 transition-all"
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
          <div className="flex items-center gap-3">
            <select
              value={vehicleDirectionFilter}
              onChange={(e) => setVehicleDirectionFilter(e.target.value as 'all' | 'inbound' | 'outbound')}
              className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orangeUKH/30"
            >
              <option value="all">ทั้งหมด</option>
              <option value="inbound">รถขาเข้า</option>
              <option value="outbound">รถขาออก</option>
            </select>
            <div className="w-80">
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหารหัส, ชื่อเกรด, รายละเอียด..."
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">รหัสเกรด</th>
                <th className="px-6 py-4 font-bold">ชื่อเกรดพาหนะ</th>
                <th className="px-6 py-4 font-bold">ประเภทรถ</th>
                <th className="px-6 py-4 font-bold">รายละเอียด</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    {searchTerm || vehicleDirectionFilter !== 'all' ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                pagination.pagedItems.map((item: GradeItem) => (
                  <tr key={item.id} className="hover:bg-orangeUKH/20/30 transition-all group">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.gradeCode}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.gradeName}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.vehicleDirection === 'inbound' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                        {item.vehicleDirection === 'inbound' ? 'รถขาเข้า' : 'รถขาออก'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">
                      {item.description || '-'}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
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

export default GradesSetup;
