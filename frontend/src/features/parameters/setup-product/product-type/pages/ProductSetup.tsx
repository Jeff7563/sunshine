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
import IsActive from '../../../shared/components/IsActive';
import type { ProductTypeItem, ProductTypeFormData } from '../types';
import { PRODUCT_TYPE_MOCK_DATA, PRODUCT_TYPE_INITIAL_FORM } from '../mocks/productType.mocks';

export interface ProductSetupProps {
  // Reserved for future use — currently no external props required
}

const ProductSetup = () => {
  const [items, setItems] = useState<ProductTypeItem[]>(PRODUCT_TYPE_MOCK_DATA);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['category_name', 'remark'],
      }),
    [items, searchTerm]
  );

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  const [formData, setFormData] = useState<ProductTypeFormData>(PRODUCT_TYPE_INITIAL_FORM);

  const handleSubmit = () => {
    if (!formData.category_name) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกชื่อประเภทสินค้า',
        confirmButtonColor: '#f97316',
      });
      return;
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.category_id === editingId
            ? { ...item, category_name: formData.category_name, remark: formData.remark, is_active: formData.is_active }
            : item
        )
      );
      setEditingId(null);
    } else {
      const newItem: ProductTypeItem = {
        category_id: Math.max(...items.map((i) => i.category_id), 0) + 1,
        category_name: formData.category_name,
        remark: formData.remark,
        is_active: formData.is_active,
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

  const handleEdit = (item: ProductTypeItem) => {
    setEditingId(item.category_id);
    setFormData({
      category_name: item.category_name,
      remark: item.remark || '',
      is_active: item.is_active !== false,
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
        setItems((prev) => prev.filter((item) => item.category_id !== id));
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
    setFormData(PRODUCT_TYPE_INITIAL_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-2xl font-bold text-gray-700 flex items-center gap-2">
          <FaPencil className="text-orangeUKH w-5 h-5" />
          ประเภทสินค้า
        </h2>
        <p className="text-gray-500 mt-1">จัดการข้อมูลประเภทสินค้าที่ใช้ในระบบ</p>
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
            {/* Name */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600">
                ชื่อประเภทสินค้า <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.category_name}
                onChange={(e) => setFormData((prev) => ({ ...prev, category_name: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orangeUKH focus:ring-4 focus:ring-orangeUKH/10 outline-none transition-all"
                placeholder="เช่น เครื่องใช้ไฟฟ้า"
              />
            </div>

            {/* Remark */}
            <div className="space-y-2 lg:col-span-3">
              <label className="text-sm font-semibold text-gray-600">
                หมายเหตุ / รายละเอียดเพิ่มเติม
              </label>
              <textarea
                rows={2}
                value={formData.remark}
                onChange={(e) => setFormData((prev) => ({ ...prev, remark: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orangeUKH focus:ring-4 focus:ring-orangeUKH/10 outline-none transition-all resize-none"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับประเภทสินค้านี้..."
              />
            </div>
          </div>

          {/* Status Toggle */}
          <div className='mt-4'>
            <IsActive value={formData.is_active} onChange={(v) => setFormData((prev) => ({ ...prev, is_active: v }))} />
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
                <th className="px-6 py-4 font-bold">ชื่อประเภทสินค้า</th>
                <th className="px-6 py-4 font-bold">หมายเหตุ</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                pagination.pagedItems.map((item) => (
                  <tr key={item.category_id} className=" transition-all group">
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.category_name}</td>
                    <td className="px-6 py-4 text-gray-600">{item.remark}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.is_active !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {item.is_active !== false ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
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
                          onClick={() => handleDelete(item.category_id)}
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
