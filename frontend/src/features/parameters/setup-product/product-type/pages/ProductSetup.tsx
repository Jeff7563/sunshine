import { FaPencil } from 'react-icons/fa6';
import FormSection from '../../../../parameters/shared/components/FormSection';
import FormInput from '../../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import AddDataButton from "@/features/parameters/shared/components/AddDataButton";
import SetupFormActions from '../../shared/components/SetupFormActions';
import ActionButtons from '../../../shared/components/ActionButtons';
import SearchFilter from '../../../shared/components/SearchFilter';
import type { ProductTypeItem, ProductTypeFormData } from '../types';
import { MOCK_PRODUCT_TYPES, INITIAL_PRODUCT_TYPE_FORM } from '../../../../../mocks';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const ProductSetup = () => {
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
  } = useSetupCrud<ProductTypeItem, ProductTypeFormData>({
    initialData: MOCK_PRODUCT_TYPES as any,
    initialForm: INITIAL_PRODUCT_TYPE_FORM,
    idField: 'category_id',
    searchFields: ['category_name', 'remark'],
    toFormData: (item) => ({
      category_name: item.category_name,
      remark: item.remark ?? '',
      is_active: item.is_active !== false,
    }),
    toItem: (form, id) => ({
      id,
      category_id: id,
      category_name: form.category_name,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.category_name ? 'กรุณากรอกชื่อประเภทสินค้า' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
    entityLabel: 'ประเภทสินค้า',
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
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item) => (
        <span
          className={
            item.is_active !== false ? "text-green-600" : "text-red-600"
          }
        >
          {item.is_active !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '120px',
      render: (item) => (
        <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.category_id)} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader title="ประเภทสินค้า" subtitle="จัดการข้อมูลประเภทสินค้าที่ใช้ในระบบ" icon={FaPencil} />

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="ชื่อประเภทสินค้า"
              placeholder="เช่น เครื่องใช้ไฟฟ้า"
              value={formData.category_name}
              onChange={(v) => updateField('category_name', v as string)}
              required
            />
            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับประเภทสินค้านี้..."
                type="textarea"
                rows={2}
                value={formData.remark}
                onChange={(v) => updateField('remark', v as string)}
              />
            </div>
          </div>

          <div className="mt-4">
            <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
          </div>

          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      <DashboardMainTable<ProductTypeItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaPencil}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อประเภท, หมายเหตุ..."
            />
            {!showForm && editingId === null && <AddDataButton onClick={() => setShowForm(true)} />}
          </>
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
