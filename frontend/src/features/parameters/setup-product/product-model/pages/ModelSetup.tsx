import { useState, useMemo } from 'react';
import { FaPencil, FaListUl, FaPlus } from 'react-icons/fa6';
import { TbEdit, TbTrash } from 'react-icons/tb';
import Swal from 'sweetalert2';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import ModelLookup from '../../shared/components/ModelLookup';
import { MOCK_BRANDS } from '../../shared/mockData';
import SearchFilter from '../../../shared/components/SearchFilter';
import { Pagination, usePagination } from '../../../../../shared';
import type { ModelItem, ModelFormData } from '../type';
import IsActive from '../../../shared/components/IsActive';

const brandLookupData = MOCK_BRANDS.map((brand) => ({ value: brand }));

// Mock data - 5 model items (main models only)
const initialData: ModelItem[] = [
  {
    id: 1,
    modelCode: 'MDL-001',
    modelName: 'CB150R',
    brand: 'Honda',
    note: 'รถจักรยานยนต์แนวสปอร์ต',
    isActive: true,
  },
  {
    id: 2,
    modelCode: 'MDL-002',
    modelName: 'NMAX',
    brand: 'Yamaha',
    note: 'รถจักรยานยนต์สกู๊ตเตอร์',
    isActive: true,
  },
  {
    id: 3,
    modelCode: 'MDL-003',
    modelName: 'Ninja 300',
    brand: 'Kawasaki',
    note: 'รถจักรยานยนต์แนวสปอร์ต',
    isActive: true,
  },
  {
    id: 4,
    modelCode: 'MDL-004',
    modelName: 'GSX-R150',
    brand: 'Suzuki',
    note: 'รถจักรยานยนต์แนวสปอร์ต',
    isActive: false,
  },
  {
    id: 5,
    modelCode: 'MDL-005',
    modelName: 'Monster',
    brand: 'Ducati',
    note: 'รถจักรยานยนต์แนวเน็กเก็ด',
    isActive: true,
  },
];

const ModelSetup = () => {
  const [items, setItems] = useState<ModelItem[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;

    const term = searchTerm.toLowerCase();
    return items.filter((item) => {
      return (
        String(item.modelCode || '').toLowerCase().includes(term) ||
        String(item.modelName || '').toLowerCase().includes(term) ||
        String(item.brand || '').toLowerCase().includes(term) ||
        String(item.note || '').toLowerCase().includes(term)
      );
    });
  }, [items, searchTerm]);

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  // Form state
  const [formData, setFormData] = useState<ModelFormData>({
    modelCode: '',
    modelName: '',
    brand: '',
    note: '',
    isActive: true,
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
              isActive: formData.isActive,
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

  const handleEdit = (item: ModelItem) => {
    setEditingId(item.id);
    setFormData({
      modelCode: item.modelCode,
      modelName: item.modelName,
      brand: item.brand,
      note: item.note || '',
      isActive: item.isActive !== false,
    });
    setShowForm(true);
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
    setFormData({ modelCode: '', modelName: '', brand: '', note: '', isActive: true });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-2xl font-bold text-gray-700 flex items-center gap-2">
          <FaPencil className="text-orangeUKH w-5 h-5" />
          รุ่นสินค้าหลัก
        </h2>
        <p className="text-gray-500 mt-1">จัดการข้อมูลรุ่นสินค้าหลักที่ใช้ในระบบ</p>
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Model Code */}
            <FormInput
              label="รหัสรุ่นสินค้าหลัก"
              placeholder="เช่น MDL-001"
              value={formData.modelCode}
              onChange={(value) => setFormData((prev) => ({ ...prev, modelCode: value as string }))}
              required
            />

            {/* Model Name */}
            <FormInput
              label="ชื่อรุ่นสินค้าหลัก"
              placeholder="เช่น CB150R"
              value={formData.modelName}
              onChange={(value) => setFormData((prev) => ({ ...prev, modelName: value as string }))}
              required
            />

            {/* Brand Lookup */}
            <ModelLookup
              label="ยี่ห้อสินค้า"
              placeholder="เลือกยี่ห้อ..."
              modalTitle="เลือกยี่ห้อสินค้า"
              displayFormat={(item) => String(item?.value || '')}
              data={brandLookupData}
              columns={[{ key: 'value', label: 'ยี่ห้อ' }]}
              value={brandLookupData.find((item) => item.value === formData.brand)}
              onSelect={(item) => setFormData((prev) => ({ ...prev, brand: item.value }))}
              onClear={() => setFormData((prev) => ({ ...prev, brand: '' }))}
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

          {/* Status Toggle */}
          <div className='mt-4'>
            <IsActive value={formData.isActive} onChange={(v) => setFormData((prev) => ({ ...prev, isActive: v }))} />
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
              placeholder="ค้นหารหัส, ชื่อรุ่น, ยี่ห้อ, หมายเหตุ..."
            />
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
                pagination.pagedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-orangeUKH/20/30 transition-all group">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.modelCode}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.modelName}</td>
                    <td className="px-6 py-4 text-gray-600">{item.brand}</td>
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

export default ModelSetup;
