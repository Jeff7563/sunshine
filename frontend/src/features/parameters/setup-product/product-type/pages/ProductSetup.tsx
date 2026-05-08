import { useState, useMemo } from 'react';
import {
  FaPencil,
  FaPlus,
} from 'react-icons/fa6';
import { TbEdit, TbTrash } from 'react-icons/tb';
import Swal from 'sweetalert2';
import FormInput from '../../../shared/components/FormInput';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { filterItems } from '../../../shared/utils/filterUtils';
import { usePagination } from '../../../../../shared';
import IsActive from '../../../shared/components/IsActive';
import type { ProductTypeItem, ProductTypeFormData } from '../types';
import { PRODUCT_TYPE_MOCK_DATA, PRODUCT_TYPE_INITIAL_FORM } from '../mocks/productType.mocks';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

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

  const columns: ColumnDefinition<ProductTypeItem>[] = [
    {
      header: 'ชื่อประเภทสินค้า',
      key: 'category_name',
    },
    {
      header: 'หมายเหตุ',
      key: 'remark',
      render: (item) => item.remark || '-',
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '150px',
      render: (item) => (
        <IsActive value={item.is_active !== false} onChange={(v) => {
          setItems(prev => prev.map(it =>
            it.category_id === item.category_id ? { ...it, is_active: v } : it
          ));
          Swal.fire({
            icon: 'success',
            title: 'อัพเดตสถานะ',
            text: 'สถานะถูกอัพเดตเรียบร้อยแล้ว',
            confirmButtonColor: '#f97316',
          });
        }} />
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '120px',
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => handleEdit(item)}
            className="p-2 rounded-lg text-orange-500 hover:bg-orange-50 hover:text-orange-600 transition-colors"
            title="แก้ไข"
          >
            <TbEdit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(item.category_id)}
            className="p-2 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
            title="ลบ"
          >
            <TbTrash className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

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
        id: Math.max(...items.map((i) => i.id), 0) + 1,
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
      <SetupPageHeader title="ประเภทสินค้า" subtitle="จัดการข้อมูลประเภทสินค้าที่ใช้ในระบบ" icon={FaPencil} />

      {!showForm && !editingId && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
        >
          <FaPlus className="w-3 h-3" />
          เพิ่มข้อมูล
        </button>
      )}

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
              <FormInput
                label="ชื่อประเภทสินค้า"
                placeholder="เช่น เครื่องใช้ไฟฟ้า"
                value={formData.category_name}
                onChange={(v) => setFormData((prev) => ({ ...prev, category_name: v as string }))}
                required
              />
              <div className="lg:col-span-3">
                <FormInput
                  label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                  placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับประเภทสินค้านี้..."
                  type="textarea"
                  rows={2}
                  value={formData.remark}
                  onChange={(v) => setFormData((prev) => ({ ...prev, remark: v as string }))}
                />
              </div>
            </div>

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

      <DashboardMainTable<ProductTypeItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaPencil}
        columns={columns}
        data={filteredItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหารหัส, ชื่อประเภท, หมายเหตุ..."
          />
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default ProductSetup;
