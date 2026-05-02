import { useState, useMemo } from 'react';
import { FaPencil, FaListUl, FaPlus } from 'react-icons/fa6';
import { TbEdit, TbTrash } from 'react-icons/tb';
import Swal from 'sweetalert2';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import LookupInput from '../../../../../components/LookupInput';
import { MOCK_BRANDS } from '../../shared/mockData';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { Pagination, usePagination } from '../../../../../shared';
import type { ModelItem, ModelFormData } from '../types';
import IsActive from '../../../shared/components/IsActive';
import { MAIN_MODEL_MOCK_DATA, MODEL_INITIAL_FORM } from '../mocks/model.mocks';

const brandLookupData = MOCK_BRANDS.map((brand, index) => ({
  brand_id: index + 1,
  brand_name: brand,
}));

const getBrandDisplay = (brandId: number) => {
  if (!brandId) return '';
  const selected = brandLookupData.find((item) => item.brand_id === brandId);
  if (!selected) return String(brandId);
  return `${selected.brand_id} - ${selected.brand_name}`;
};

const ModelSetup = () => {
  const [items, setItems] = useState<ModelItem[]>(MAIN_MODEL_MOCK_DATA);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['model_id', 'model_name', 'secondary_modal_name', 'brand_id', 'remark', 'modal_year'],
      }),
    [items, searchTerm]
  );

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  const [formData, setFormData] = useState<ModelFormData>(MODEL_INITIAL_FORM);

  const handleSubmit = () => {
    if (!formData.model_name || !formData.brand_id) return;

    if (editingId !== null) {
      setItems((prev) =>
        prev.map((item) =>
          item.model_id === editingId
            ? {
              ...item,
              model_name: formData.model_name,
              secondary_modal_name: formData.secondary_modal_name,
              brand_id: formData.brand_id,
              brand_name: brandLookupData.find((b) => b.brand_id === formData.brand_id)?.brand_name,
              remark: formData.remark,
              modal_year: formData.modal_year,
              isActive: formData.is_active,
              is_active: formData.is_active,
            }
            : item
        )
      );
      setEditingId(null);
    } else {
      const newId = Math.max(0, ...items.map((i) => i.model_id)) + 1;
      setItems((prev) => [
        ...prev,
        {
          model_id: newId,
          model_name: formData.model_name,
          secondary_modal_name: formData.secondary_modal_name,
          brand_id: formData.brand_id,
          brand_name: brandLookupData.find((b) => b.brand_id === formData.brand_id)?.brand_name,
          remark: formData.remark,
          modal_year: formData.modal_year,
          isActive: formData.is_active,
          is_active: formData.is_active,
        },
      ]);
    }

    Swal.fire({
      icon: 'success',
      title: editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      text: editingId !== null ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
      confirmButtonColor: '#f97316',
    });

    resetForm();
  };

  const handleEdit = (item: ModelItem) => {
    setEditingId(item.model_id);
    setFormData({
      model_name: item.model_name,
      secondary_modal_name: item.secondary_modal_name ?? '',
      brand_id: item.brand_id,
      remark: item.remark ?? '',
      modal_year: item.modal_year ?? new Date().getFullYear(),
      is_active: item.is_active ?? item.isActive !== false,
    });
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (modelId: number) => {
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
        setItems((prev) => prev.filter((item) => item.model_id !== modelId));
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
    setFormData(MODEL_INITIAL_FORM);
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

      {!showForm && editingId === null && (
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

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'} icon={FaPencil}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="ชื่อรุ่นหลัก"
              placeholder="เช่น CB150R"
              value={formData.model_name}
              onChange={(value) => setFormData((prev) => ({ ...prev, model_name: value as string }))}
              required
            />
            <FormInput
              label="ชื่อรุ่นรอง"
              placeholder="เช่น CB150R Streetfire"
              value={formData.secondary_modal_name}
              onChange={(value) => setFormData((prev) => ({ ...prev, secondary_modal_name: value as string }))}
            />
            <LookupInput
              label="ยี่ห้อสินค้า"
              placeholder="เลือกยี่ห้อ..."
              value={formData.brand_id ? String(formData.brand_id) : ''}
              displayValue={getBrandDisplay(formData.brand_id)}
              onChange={(value) => {
                const parsed = Number(value);
                setFormData((prev) => ({ ...prev, brand_id: Number.isNaN(parsed) ? 0 : parsed }));
              }}
              onSelect={(item) => setFormData((prev) => ({ ...prev, brand_id: Number(item.brand_id ?? 0) }))}
              lookupColumns={[
                { key: 'brand_id', label: 'Brand ID', width: '30%' },
                { key: 'brand_name', label: 'ชื่อยี่ห้อ', width: '70%' },
              ]}
              lookupData={brandLookupData as unknown as Record<string, unknown>[]}
              lookupTitle="เลือกยี่ห้อสินค้า"
              required
            />
            <FormInput
              label="รุ่นปี"
              placeholder="เช่น 2024"
              value={String(formData.modal_year ?? '')}
              onChange={(value) => {
                const parsed = Number(value);
                setFormData((prev) => ({ ...prev, modal_year: Number.isNaN(parsed) ? new Date().getFullYear() : parsed }));
              }}
            />
            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับรุ่นสินค้านี้..."
                value={formData.remark}
                onChange={(value) => setFormData((prev) => ({ ...prev, remark: value as string }))}
                type="textarea"
                rows={2}
              />
            </div>
          </div>

          <div className="mt-4">
            <IsActive value={formData.is_active} onChange={(v) => setFormData((prev) => ({ ...prev, is_active: v }))} />
          </div>

          <div className="mt-8 flex items-center justify-end gap-3 border-t pt-6">
            <button onClick={resetForm} className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
              ยกเลิก
            </button>
            <button onClick={handleSubmit} className="bg-orangeUKH text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all">
              {editingId !== null ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
            </button>
          </div>
        </FormSection>
      )}

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between gap-4">
          <h3 className="font-bold flex items-center gap-2 text-gray-700">
            <FaListUl className="text-orangeUKH w-4 h-4" />
            รายการข้อมูลที่บันทึกแล้ว
          </h3>
          <div className="w-80">
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหา model_id, model_name, brand_id..." />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">Model ID</th>
                <th className="px-6 py-4 font-bold">Model Name</th>
                <th className="px-6 py-4 font-bold">Secondary Model Name</th>
                <th className="px-6 py-4 font-bold">Brand ID</th>
                <th className="px-6 py-4 font-bold">Remark</th>
                <th className="px-6 py-4 font-bold">Model Year</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-400">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                pagination.pagedItems.map((item) => (
                  <tr key={item.model_id} className="hover:bg-orangeUKH/20/30 transition-all group">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.model_id}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.model_name}</td>
                    <td className="px-6 py-4 text-gray-600">{item.secondary_modal_name || '-'}</td>
                    <td className="px-6 py-4 text-gray-600">{item.brand_id}</td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{item.remark || '-'}</td>
                    <td className="px-6 py-4 text-gray-600">{item.modal_year || '-'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${(item.is_active ?? item.isActive) !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {(item.is_active ?? item.isActive) !== false ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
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
                          onClick={() => handleDelete(item.model_id)}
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
