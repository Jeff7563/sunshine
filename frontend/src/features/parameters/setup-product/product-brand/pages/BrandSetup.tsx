import { useState, useMemo } from 'react';
import { FaPencil, FaListUl, FaPlus } from 'react-icons/fa6';
import { TbEdit, TbTrash } from 'react-icons/tb';
import Swal from 'sweetalert2';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { Pagination, usePagination } from '../../../../../shared';
import type { BrandItem, BrandFormData } from '../type';
import IsActive from '../../../shared/components/IsActive';
interface BrandItemWithLogo extends BrandItem {
  logoPreviewUrl?: string;
}

// Mock data - 5 brand items
const initialData: BrandItem[] = [
  {
    id: 1,
    brandCode: 'BRD-001',
    brandName: 'Honda',
    note: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น',
    isActive: true,
  },
  {
    id: 2,
    brandCode: 'BRD-002',
    brandName: 'Yamaha',
    note: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น',
    isActive: true,
  },
  {
    id: 3,
    brandCode: 'BRD-003',
    brandName: 'Kawasaki',
    note: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น',
    isActive: true,
  },
  {
    id: 4,
    brandCode: 'BRD-004',
    brandName: 'Suzuki',
    note: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น',
    isActive: false,
  },
  {
    id: 5,
    brandCode: 'BRD-005',
    brandName: 'Ducati',
    note: 'ยี่ห้อรถจักรยานยนต์จากอิตาลี',
    isActive: true,
  },
];

const BrandSetup = () => {
  const [items, setItems] = useState<BrandItemWithLogo[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['brandCode', 'brandName', 'note'],
      }),
    [items, searchTerm]
  );

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  // Form state
  const [formData, setFormData] = useState<BrandFormData>({
    brandCode: '',
    brandName: '',
    note: '',
    isActive: true,
  });

  const handleSubmit = () => {
    if (!formData.brandCode || !formData.brandName) return;

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
              ...item,
              brandCode: formData.brandCode,
              brandName: formData.brandName,
              note: formData.note,
              isActive: formData.isActive,
            }
            : item
        )
      );
      setEditingId(null);
    } else {
      const newItem: BrandItem = {
        id: Math.max(...items.map((i) => i.id), 0) + 1,
        brandCode: formData.brandCode,
        brandName: formData.brandName,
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

  const handleEdit = (item: BrandItem) => {
    setEditingId(item.id);
    setFormData({
      brandCode: item.brandCode,
      brandName: item.brandName,
      note: item.note || '',
      isActive: item.isActive !== false,
    });
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณแน่ใจหรือไม่ที่จะลบยี่ห้อสินค้านี้?',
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
    setFormData({ brandCode: '', brandName: '', note: '', isActive: true });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-700 flex items-center gap-2">
          <FaPencil className="text-orangeUKH w-5 h-5" />
          ยี่ห้อสินค้า
        </h2>
        <p className="text-gray-500 mt-1">จัดการข้อมูลยี่ห้อสินค้าที่ใช้ในระบบ</p>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Brand Code */}
            <FormInput
              label="รหัสยี่ห้อสินค้า"
              placeholder="เช่น BRD-001"
              value={formData.brandCode}
              onChange={(value) => setFormData((prev) => ({ ...prev, brandCode: value as string }))}
              required
            />

            {/* Brand Name */}
            <FormInput
              label="ชื่อยี่ห้อสินค้า"
              placeholder="เช่น Honda"
              value={formData.brandName}
              onChange={(value) => setFormData((prev) => ({ ...prev, brandName: value as string }))}
              required
            />

            {/* Note */}
            <div className="md:col-span-2">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับยี่ห้อสินค้านี้..."
                value={formData.note}
                onChange={(value) => setFormData((prev) => ({ ...prev, note: value as string }))}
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
          <div className="w-80">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อยี่ห้อ, หมายเหตุ..."
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">รหัสยี่ห้อ</th>
                <th className="px-6 py-4 font-bold">ชื่อยี่ห้อสินค้า</th>
                <th className="px-6 py-4 font-bold">โลโก้</th>
                <th className="px-6 py-4 font-bold">หมายเหตุ</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                pagination.pagedItems.map((item: BrandItemWithLogo) => (
                  <tr key={item.id} className="hover:bg-orangeUKH/20/30 transition-all group">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.brandCode}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.brandName}</td>
                    <td className="px-6 py-4">
                      {item.logoPreviewUrl ? (
                        <img
                          src={item.logoPreviewUrl}
                          alt={item.brandName}
                          className="w-12 h-12 object-cover rounded-lg"
                        />
                      ) : (
                        <span className="text-gray-400 text-xs">ไม่มีโลโก้</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">
                      {item.note || '-'}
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

export default BrandSetup;
