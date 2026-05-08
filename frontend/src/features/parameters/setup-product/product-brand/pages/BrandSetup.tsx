import { FaPencil } from 'react-icons/fa6';
import { TbEdit, TbTrash } from 'react-icons/tb';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import SearchFilter from '../../../shared/components/SearchFilter';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import type { BrandItem, BrandFormData } from '../types';
import { BRAND_MOCK_DATA, BRAND_INITIAL_FORM } from '../mocks/brand.mocks';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';


// ─── Component ────────────────────────────────────────────────────────────────

const BrandSetup = () => {
  const {
    setItems,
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
  } = useSetupCrud<BrandItem, BrandFormData>({
    initialData: BRAND_MOCK_DATA,
    initialForm: BRAND_INITIAL_FORM,
    searchFields: ['brand_id', 'brand_name', 'remark'],
    toFormData: (item) => ({
      brand_name: item.brand_name,
      remark: item.remark ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      brand_id: id,
      brand_name: form.brand_name,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.brand_name) return 'กรุณากรอกชื่อยี่ห้อสินค้า';
      return null;
    },
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบยี่ห้อสินค้านี้?',
    entityLabel: 'ยี่ห้อสินค้า',
  });

  const columns: ColumnDefinition<BrandItem>[] = [
    {
      header: 'รหัสสินค้า',
      key: 'brand_id',
    },
    {
      header: 'ชื่อยี่ห้อสินค้า',
      key: 'brand_name',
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
        <IsActive value={item.is_active ?? item.isActive !== false} onChange={(v) => {
          setItems((prev: BrandItem[]) => prev.map(it =>
            it.brand_id === item.brand_id ? { ...it, is_active: v, isActive: v } : it
          ));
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
            onClick={() => handleDelete(item.id)}
            className="p-2 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
            title="ลบ"
          >
            <TbTrash className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}
          icon={FaPencil}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="ชื่อยี่ห้อสินค้า"
              placeholder="เช่น Honda"
              value={formData.brand_name}
              onChange={(v) => updateField('brand_name', v as string)}
              required
            />
            <div className="md:col-span-2">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับยี่ห้อสินค้านี้..."
                value={formData.remark}
                onChange={(v) => updateField('remark', v as string)}
                type="textarea"
                rows={2}
              />
            </div>
          </div>

          <div className="mt-4">
            <IsActive
              value={formData.is_active}
              onChange={(v) => updateField('is_active', v)}
            />
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      <DashboardMainTable<BrandItem>
        title="ยี่ห้อสินค้า"
        subtitle="จัดการข้อมูลยี่ห้อสินค้าที่ใช้ในระบบ"
        icon={FaPencil}
        columns={columns}
        data={pagination.pagedItems as BrandItem[]}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา รหัสสินค้า, ชื่อยี่ห้อ, หมายเหตุ..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}

      />
    </div>
  );
};

export default BrandSetup;
