import { useState, useMemo } from 'react';
import {  FaPencil, FaListUl, FaPlus } from 'react-icons/fa6';
import { TbEdit, TbTrash } from 'react-icons/tb';
import Swal from 'sweetalert2';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import ModelLookup from '../../shared/components/ModelLookup';
import { MOCK_BRANDS, MOCK_MODELS, MOCK_STYLES, MOCK_COLORS, MOCK_SIZES } from '../../shared/mockData';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { Pagination, usePagination } from '../../../../../shared';
import type { PriceItem, PriceFormData } from '../type';
import IsActive from '../../../shared/components/IsActive';

const brandLookupData = MOCK_BRANDS.map((value) => ({ value }));
const modelLookupData = MOCK_MODELS.map((value) => ({ value }));
const styleLookupData = MOCK_STYLES.map((value) => ({ value }));
const colorLookupData = MOCK_COLORS.map((value) => ({ value }));
const sizeLookupData = MOCK_SIZES.map((value) => ({ value }));

// Mock data - 5 price items
const initialData: PriceItem[] = [
  {
    id: 1,
    productStatus: 'new',
    brand: 'Honda',
    model: 'CB150R',
    style: 'Sport',
    details: 'รุ่นปี 2024',
    color: 'Red',
    size: '150',
    costPrice: 45000,
    retailPrice: 65000,
    note: 'ยอดนิยม',
    isActive: true,
  },
  {
    id: 2,
    productStatus: 'new',
    brand: 'Yamaha',
    model: 'NMAX',
    style: 'Scooter',
    details: 'รุ่นปี 2024',
    color: 'Black',
    size: '155',
    costPrice: 50000,
    retailPrice: 75000,
    note: '',
    isActive: true,
  },
  {
    id: 3,
    productStatus: 'new',
    brand: 'Kawasaki',
    model: 'Ninja 300',
    style: 'Sport',
    details: 'รุ่นปี 2024',
    color: 'Green',
    size: '300',
    costPrice: 120000,
    retailPrice: 150000,
    note: '',
    isActive: true,
  },
  {
    id: 4,
    productStatus: 'old',
    brand: 'Suzuki',
    model: 'GSX-R150',
    style: 'Sport',
    details: 'รุ่นปี 2023',
    color: 'Blue',
    size: '150',
    costPrice: 40000,
    retailPrice: 55000,
    note: 'รุ่นเก่า',
    isActive: false,
  },
  {
    id: 5,
    productStatus: 'new',
    brand: 'Honda',
    model: 'PCX',
    style: 'Scooter',
    details: 'รุ่นปี 2024',
    color: 'White',
    size: '160',
    costPrice: 55000,
    retailPrice: 80000,
    note: '',
    isActive: true,
  },
];

const PriceSetup = () => {
  const [items, setItems] = useState<PriceItem[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['brand', 'model', 'style', 'color', 'size', 'details', 'note'],
      }),
    [items, searchTerm]
  );

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  // Form state
  const [formData, setFormData] = useState<PriceFormData>({
    productStatus: 'new',
    brand: '',
    model: '',
    style: '',
    details: '',
    color: '',
    size: '',
    costPrice: 0,
    retailPrice: 0,
    note: '',
    isActive: true,
  });

  const handleSubmit = () => {
    if (
      !formData.brand ||
      !formData.model ||
      !formData.style ||
      !formData.color ||
      !formData.size ||
      !formData.costPrice ||
      !formData.retailPrice
    ) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด',
        confirmButtonColor: '#f97316',
      });
      return;
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
              ...item,
              productStatus: formData.productStatus,
              brand: formData.brand,
              model: formData.model,
              style: formData.style,
              details: formData.details,
              color: formData.color,
              size: formData.size,
              costPrice: formData.costPrice,
              retailPrice: formData.retailPrice,
              note: formData.note,
              isActive: formData.isActive,
            }
            : item
        )
      );
      setEditingId(null);
    } else {
      const newItem: PriceItem = {
        id: Math.max(...items.map((i) => i.id), 0) + 1,
        productStatus: formData.productStatus,
        brand: formData.brand,
        model: formData.model,
        style: formData.style,
        details: formData.details,
        color: formData.color,
        size: formData.size,
        costPrice: formData.costPrice,
        retailPrice: formData.retailPrice,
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

  const handleEdit = (item: PriceItem) => {
    setEditingId(item.id);
    setFormData({
      productStatus: item.productStatus,
      brand: item.brand,
      model: item.model,
      style: item.style,
      details: item.details || '',
      color: item.color,
      size: item.size,
      costPrice: item.costPrice,
      retailPrice: item.retailPrice,
      note: item.note || '',
      isActive: item.isActive !== false,
    });
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณแน่ใจหรือไม่ที่จะลบราคามาตรฐานนี้?',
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
    setFormData({
      productStatus: 'new',
      brand: '',
      model: '',
      style: '',
      details: '',
      color: '',
      size: '',
      costPrice: 0,
      retailPrice: 0,
      note: '',
      isActive: true,
    });
    setEditingId(null);
    setShowForm(false);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('th-TH').format(price);
  };

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-2xl font-bold text-gray-700 flex items-center gap-2">
          <FaPencil className="text-orangeUKH w-5 h-5" />
          ราคามาตรฐาน
        </h2>
        <p className="text-gray-500 mt-1">จัดการข้อมูลราคามาตรฐานที่ใช้ในระบบ</p>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Info Card */}
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h4 className="text-sm font-semibold mb-3">ข้อมูลทั่วไป</h4>
            <div className="flex items-center gap-4 mb-3">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="productStatus"
                  value="new"
                  checked={formData.productStatus === 'new'}
                  onChange={(e) => setFormData((prev) => ({ ...prev, productStatus: e.target.value as 'new' | 'old' }))}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">ใหม่</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="productStatus"
                  value="old"
                  checked={formData.productStatus === 'old'}
                  onChange={(e) => setFormData((prev) => ({ ...prev, productStatus: e.target.value as 'new' | 'old' }))}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">เก่า</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <ModelLookup
                label="ยี่ห้อ"
                placeholder="เลือกยี่ห้อ..."
                modalTitle="เลือกยี่ห้อ"
                displayFormat={(item) => String(item?.value || '')}
                data={brandLookupData}
                columns={[{ key: 'value', label: 'ยี่ห้อ' }]}
                value={brandLookupData.find((item) => item.value === formData.brand)}
                onSelect={(item) => setFormData((prev) => ({ ...prev, brand: item.value }))}
                onClear={() => setFormData((prev) => ({ ...prev, brand: '' }))}
                required
              />

              <ModelLookup
                label="รุ่น"
                placeholder="เลือกรุ่น..."
                modalTitle="เลือกรุ่น"
                displayFormat={(item) => String(item?.value || '')}
                data={modelLookupData}
                columns={[{ key: 'value', label: 'รุ่น' }]}
                value={modelLookupData.find((item) => item.value === formData.model)}
                onSelect={(item) => setFormData((prev) => ({ ...prev, model: item.value }))}
                onClear={() => setFormData((prev) => ({ ...prev, model: '' }))}
                required
              />

              <ModelLookup
                label="แบบ"
                placeholder="เลือกแบบ..."
                modalTitle="เลือกแบบ"
                displayFormat={(item) => String(item?.value || '')}
                data={styleLookupData}
                columns={[{ key: 'value', label: 'แบบ' }]}
                value={styleLookupData.find((item) => item.value === formData.style)}
                onSelect={(item) => setFormData((prev) => ({ ...prev, style: item.value }))}
                onClear={() => setFormData((prev) => ({ ...prev, style: '' }))}
                required
              />
            </div>
          </div>

          {/* Details & Specs */}
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h4 className="text-sm font-semibold mb-3">สเปค / รายละเอียด</h4>
            <FormInput
              label="รายละเอียด"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={formData.details}
              onChange={(value) => setFormData((prev) => ({ ...prev, details: value as string }))}
              type="textarea"
              rows={2}
            />

            <div className="grid grid-cols-2 gap-3 mt-3">
              <ModelLookup
                label="สี"
                placeholder="เลือกสี..."
                modalTitle="เลือกสี"
                displayFormat={(item) => String(item?.value || '')}
                data={colorLookupData}
                columns={[{ key: 'value', label: 'สี' }]}
                value={colorLookupData.find((item) => item.value === formData.color)}
                onSelect={(item) => setFormData((prev) => ({ ...prev, color: item.value }))}
                onClear={() => setFormData((prev) => ({ ...prev, color: '' }))}
                required
              />
              <ModelLookup
                label="ขนาด (ซีซี)"
                placeholder="เลือกขนาด..."
                modalTitle="เลือกขนาด (ซีซี)"
                displayFormat={(item) => String(item?.value || '')}
                data={sizeLookupData}
                columns={[{ key: 'value', label: 'ขนาด (ซีซี)' }]}
                value={sizeLookupData.find((item) => item.value === formData.size)}
                onSelect={(item) => setFormData((prev) => ({ ...prev, size: item.value }))}
                onClear={() => setFormData((prev) => ({ ...prev, size: '' }))}
                required
              />
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h4 className="text-sm font-semibold mb-3">ราคา</h4>
            <div className="grid grid-cols-2 gap-3">
              <FormInput
                label="ราคาต้นทุนไม่รวมภาษี"
                placeholder="0.00"
                value={formData.costPrice}
                onChange={(value) => setFormData((prev) => ({ ...prev, costPrice: value as number }))}
                type="number"
                required
              />
              <FormInput
                label="ราคาขายหน้าร้านรวมภาษี"
                placeholder="0.00"
                value={formData.retailPrice}
                onChange={(value) => setFormData((prev) => ({ ...prev, retailPrice: value as number }))}
                type="number"
                required
              />
            </div>
            
          </div>

          {/* Media & Notes */}
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h4 className="text-sm font-semibold mb-3">สื่อ / หมายเหตุ</h4>
            <div className="mt-3">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับราคานี้..."
                value={formData.note}
                onChange={(value) => setFormData((prev) => ({ ...prev, note: value as string }))}
                type="textarea"
                rows={2}
              />
            </div>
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
              placeholder="ค้นหายี่ห้อ, รุ่น, สไตล์, สี, ขนาด..."
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-4 font-bold">สถานะ</th>
                <th className="px-4 py-4 font-bold">ยี่ห้อ</th>
                <th className="px-4 py-4 font-bold">รุ่น</th>
                <th className="px-4 py-4 font-bold">แบบ</th>
                <th className="px-4 py-4 font-bold">สี</th>
                <th className="px-4 py-4 font-bold">ขนาด</th>
                <th className="px-4 py-4 font-bold">ต้นทุน</th>
                <th className="px-4 py-4 font-bold">ขายหน้าร้าน</th>
                <th className="px-4 py-4 font-bold">รูป</th>
                <th className="px-4 py-4 font-bold text-center">การใช้งาน</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={12} className="px-6 py-8 text-center text-gray-400">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                pagination.pagedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-orangeUKH/20/30 transition-all group">
                    <td className="px-4 py-4">
                      {item.productStatus === 'new' ? (
                        <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">
                          ใหม่
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-xs font-bold">
                          เก่า
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-gray-600 font-medium">{item.brand}</td>
                    <td className="px-4 py-4 text-gray-600">{item.model}</td>
                    <td className="px-4 py-4 text-gray-600">{item.style}</td>
                    <td className="px-4 py-4 text-gray-600">{item.color}</td>
                    <td className="px-4 py-4 text-gray-600">{item.size}</td>
                    <td className="px-4 py-4 text-gray-600">
                      {formatPrice(item.costPrice)}
                    </td>
                    <td className="px-4 py-4 text-gray-600 font-medium">
                      {formatPrice(item.retailPrice)}
                    </td>
                    <td className="px-4 py-4">
                      {item.carPreviewUrl ? (
                        <img
                          src={item.carPreviewUrl}
                          alt="Car"
                          className="w-12 h-12 object-cover rounded-lg"
                        />
                      ) : (
                        <span className="text-gray-400 text-xs">ไม่มีรูป</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center">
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

export default PriceSetup;
