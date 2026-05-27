import { useState } from 'react';
import { FaBuilding, FaPlus, FaTrash } from 'react-icons/fa6';
import FormInput from '@/features/parameters/shared/components/FormInput';
import FormSection from '@/features/parameters/shared/components/FormSection';
import { LookupInput } from '@/components';
import IsActive from '@/features/parameters/shared/components/IsActive';
import { DashboardMainTable } from '@/components';
import { useSetupCrud } from '@/features/parameters/setup-product/shared/hooks/useSetupCrud';
import SetupPageHeader from '@/features/parameters/shared/components/SetupPageHeader';
import SetupAddButton from '@/features/parameters/shared/components/SetupAddButton';
import SetupFormActions from '@/features/parameters/setup-product/shared/components/SetupFormActions';
import ActionButtons from '@/features/parameters/shared/components/ActionButtons';
import SearchBar from '@/components/forms/SearchBar';
import type { BranchProductItem, BranchProductFormData } from '../types';
import type { ColumnDefinition } from '@/components';

const BRANCH_PRODUCT_INITIAL_FORM: BranchProductFormData = {
  category_id: 0,
  branch_id: 0,
  product_id: 0,
  product_name_th: '',
  product_group: '',
  warehouse_name: '',
  storages: ['', '', ''],
  is_active: true,
};

type BranchLookupItem = {
  branch_id: number;
  branch_name: string;
};

type ProductLookupItem = {
  product_id: number;
  product_name_th: string;
  product_name_en?: string;
};

type CategoryLookupItem = {
  category_id: number;
  category_name: string;
};

const branchLookupData: BranchLookupItem[] = [];
const productLookupData: ProductLookupItem[] = [];
const categoryLookupData: CategoryLookupItem[] = [];

const getBranchDisplay = (branchId: number) => {
  if (!branchId) return '';
  const selected = branchLookupData.find((item) => item.branch_id === branchId);
  if (!selected) return String(branchId);
  return `${selected.branch_id} - ${selected.branch_name}`;
};

const getProductDisplay = (productId: number) => {
  if (!productId) return '';
  const selected = productLookupData.find((item) => item.product_id === productId);
  if (!selected) return String(productId);
  return `${selected.product_id} - ${selected.product_name_th}`;
};

const getCategoryDisplay = (categoryId: number) => {
  if (!categoryId) return '';
  const selected = categoryLookupData.find((item) => item.category_id === categoryId);
  if (!selected) return String(categoryId);
  return `${selected.category_id} - ${selected.category_name}`;
};

const BranchProductPage = () => {
  const [storageFields, setStorageFields] = useState<string[]>(['', '', '']);

  const {
    editingId,
    showForm,
    setShowForm,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<BranchProductItem, BranchProductFormData>({
    initialData: [],
    initialForm: BRANCH_PRODUCT_INITIAL_FORM,
    idField: 'id',
    searchFields: ['branch_id', 'product_id', 'product_name_th', 'product_group', 'warehouse_name'],
    toFormData: (item) => ({
      category_id: item.category_id,
      branch_id: item.branch_id,
      product_id: item.product_id,
      product_name_th: item.product_name_th,
      product_group: item.product_group ?? '',
      warehouse_name: item.warehouse_name ?? '',
      storages: item.storages ?? ['', '', ''],
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      branch_id: form.branch_id,
      product_id: form.product_id,
      category_id: form.category_id,
      product_name_th: form.product_name_th,
      product_name_en: productLookupData.find((p) => p.product_id === form.product_id)?.product_name_en,
      product_group: form.product_group,
      warehouse_name: form.warehouse_name,
      storages: form.storages,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.branch_id || !form.product_id || !form.category_id || !form.product_name_th) {
        return 'กรุณากรอกข้อมูลที่จำเป็น (รหัสสาขา, รหัสสินค้า, ประเภทสินค้า, ชื่อสินค้า)';
      }
      return null;
    },
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลแฟ้มสินค้าเฉพาะสาขานี้?',
    entityLabel: 'แฟ้มสินค้าเฉพาะสาขาที่ระบุ',
  });

  const columns: ColumnDefinition<BranchProductItem>[] = [
    {
      header: 'รหัสสาขา',
      key: 'branch_id',
      width: '10%',
      render: (item) => getBranchDisplay(item.branch_id),
    },
    {
      header: 'รหัสสินค้า',
      key: 'product_id',
      width: '10%',
      render: (item) => getProductDisplay(item.product_id),
    },
    {
      header: 'ชื่อสินค้า (ไทย)',
      key: 'product_name_th',
      width: '20%',
    },
    {
      header: 'ประเภทสินค้า',
      key: 'category_id',
      width: '15%',
      render: (item) => getCategoryDisplay(item.category_id),
    },
    {
      header: 'กลุ่มสินค้า',
      key: 'product_group',
      width: '15%',
      render: (item) => item.product_group || '-',
    },
    {
      header: 'ชื่อคลัง',
      key: 'warehouse_name',
      width: '15%',
      render: (item) => item.warehouse_name || '-',
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '10%',
      render: (item) => (
        <span className={item.is_active !== false ? 'text-green-600' : 'text-red-600'}>
          {item.is_active !== false ? 'เปิด' : 'ปิด'}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '120px',
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.id!)}
          />
        </div>
      ),
    },
  ];

  const handleAddStorage = () => {
    const newStorages = [...storageFields, ''];
    setStorageFields(newStorages);
    updateField('storages', newStorages);
  };

  const handleRemoveStorage = (index: number) => {
    const newStorages = storageFields.filter((_, i) => i !== index);
    setStorageFields(newStorages);
    updateField('storages', newStorages);
  };

  const handleStorageChange = (index: number, value: string) => {
    const newStorages = [...storageFields];
    newStorages[index] = value;
    setStorageFields(newStorages);
    updateField('storages', newStorages);
  };

  const handleProductSelect = (item: ProductLookupItem) => {
    updateField('product_id', item.product_id);
    updateField('product_name_th', item.product_name_th);
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="แฟ้มสินค้าเฉพาะสาขาที่ระบุ"
        icon={FaBuilding}
      />

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          {/* ข้อมูลพื้นฐานสินค้าสาขา */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลพื้นฐาน
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <LookupInput
                label="รหัสสาขา"
                placeholder="เลือกสาขา..."
                value={formData.branch_id ? String(formData.branch_id) : ''}
                displayValue={getBranchDisplay(formData.branch_id)}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField('branch_id', Number.isNaN(parsed) ? 0 : parsed);
                }}
                onSelect={(item) => updateField('branch_id', Number((item as BranchLookupItem).branch_id ?? 0))}
                lookupColumns={[
                  { key: 'branch_id', label: 'Branch ID', width: '30%' },
                  { key: 'branch_name', label: 'ชื่อสาขา', width: '70%' },
                ]}
                lookupData={branchLookupData as any}
                lookupTitle="เลือกสาขา"
                required
              />

              <LookupInput
                label="ประเภทสินค้า"
                placeholder="เลือกประเภท..."
                value={formData.category_id ? String(formData.category_id) : ''}
                displayValue={getCategoryDisplay(formData.category_id)}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField('category_id', Number.isNaN(parsed) ? 0 : parsed);
                }}
                onSelect={(item) => updateField('category_id', Number((item as CategoryLookupItem).category_id ?? 0))}
                lookupColumns={[
                  { key: 'category_id', label: 'Category ID', width: '30%' },
                  { key: 'category_name', label: 'ชื่อประเภท', width: '70%' },
                ]}
                lookupData={categoryLookupData as any}
                lookupTitle="เลือกประเภทสินค้า"
                required
              />

              <LookupInput
                label="รหัสสินค้า"
                placeholder="เลือกสินค้า..."
                value={formData.product_id ? String(formData.product_id) : ''}
                displayValue={getProductDisplay(formData.product_id)}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField('product_id', Number.isNaN(parsed) ? 0 : parsed);
                }}
                onSelect={handleProductSelect}
                lookupColumns={[
                  { key: 'product_id', label: 'Product ID', width: '30%' },
                  { key: 'product_name_th', label: 'ชื่อสินค้า', width: '70%' },
                ]}
                lookupData={productLookupData as any}
                lookupTitle="เลือกสินค้า"
                required
              />

              <div className="md:col-span-1">
                <FormInput
                  label="ชื่อสินค้า - ไทย"
                  placeholder="ชื่อสินค้าภาษาไทย (อัตโนมัติ)"
                  value={formData.product_name_th}
                  onChange={() => {}}
                  readOnly
                  required
                />
              </div>

              <FormInput
                label="กลุ่มสินค้า"
                placeholder="เช่น อะไหล่หลัก, อุปกรณ์เสริม..."
                value={formData.product_group}
                onChange={(v) => updateField('product_group', v as string)}
              />

              <FormInput
                label="ชื่อคลัง"
                placeholder="ระบุชื่อคลัง..."
                value={formData.warehouse_name}
                onChange={(v) => updateField('warehouse_name', v as string)}
              />
            </div>
          </div>

          {/* ที่เก็บสินค้า */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
                ที่เก็บ (Storage Locations)
              </h3>
              <button
                type="button"
                onClick={handleAddStorage}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors active:scale-95"
              >
                <FaPlus className="w-4 h-4" />
                เพิ่มที่เก็บ
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {storageFields.map((storage, index) => (
                <div key={index} className="relative pr-10">
                  <FormInput
                    label={`ที่เก็บ ${index + 1}`}
                    placeholder={`ระบุที่เก็บ ${index + 1}...`}
                    value={storage}
                    onChange={(v) => handleStorageChange(index, v as string)}
                  />
                  {index >= 3 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveStorage(index)}
                      className="absolute -right-2 top-[38px] p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors z-10"
                      title="ลบที่เก็บ"
                    >
                      <FaTrash className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
          </div>

          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      <DashboardMainTable<BranchProductItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="แฟ้มสินค้าเฉพาะสาขาที่ระบุ"
        icon={FaBuilding}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
        headerActions={
          <>
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา รหัสสาขา, รหัสสินค้า, ชื่อสินค้า, ชื่อคลัง..."
            />
            {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: 10,
          onPageChange: (page) => pagination.setCurrentPage(page),
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default BranchProductPage;