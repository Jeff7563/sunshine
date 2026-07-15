import { FaPencil } from 'react-icons/fa6';
import FormSection from '@/components/setup/FormSection';
import FormInput from '@/components/setup/FormInput';
import IsActive from '@/components/setup/IsActive';
import { DashboardMainTable } from '@/components';
import SetupPageHeader from '@/components/setup/SetupPageHeader';
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from '@/components/setup/ActionButtons';
import SearchFilter from '@/components/setup/SearchFilter';
import type { ColumnDefinition } from '@/components';
import {
  useProductTypePage,
  type ProductTypeItem,
} from '@/regionAPI/pd/pd_product_type/controller';

interface ProductSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const ProductSetup = ({ hideTable = false, hideForm = false }: ProductSetupProps) => {
  const {
    editingId,
    formData,
    updateField,
    searchTerm,
    setSearchTerm,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
    error,
  } = useProductTypePage();

  const columns: ColumnDefinition<ProductTypeItem>[] = [
    {
      header: 'รหัสประเภทสินค้า',
      key: 'pd_product_type_code',
      render: (item) => item.pd_product_type_code || '-',
    },
    {
      header: 'ชื่อประเภทสินค้า',
      key: 'pd_product_type_name',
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
        <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.pd_product_type_id)} />
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <SetupPageHeader title="ประเภทสินค้า" subtitle="จัดการข้อมูลประเภทสินค้าที่ใช้ในระบบ" icon={FaPencil} />
        <div className="text-center py-8 text-gray-500">กำลังโหลดข้อมูล...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <SetupPageHeader title="ประเภทสินค้า" subtitle="จัดการข้อมูลประเภทสินค้าที่ใช้ในระบบ" icon={FaPencil} />
        <div className="text-center py-8 text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SetupPageHeader title="ประเภทสินค้า" subtitle="จัดการข้อมูลประเภทสินค้าที่ใช้ในระบบ" icon={FaPencil} />

      {!hideForm && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              type="text"
              label="รหัสประเภทสินค้า"
              placeholder="กรอกรหัสประเภทสินค้า"
              value={formData.code || ''}
              onChange={(v) => updateField('code', v as string)}
            />
            <FormInput
              type="text"
              label="ชื่อประเภทสินค้า"
              placeholder="กรอกชื่อประเภทสินค้า"
              value={formData.name || ''}
              onChange={(v) => updateField('name', v as string)}
              required
            />
          </div>

          <div className="mt-4">
            <IsActive value={formData.is_active ?? true} onChange={(v) => updateField('is_active', v)} />
          </div>

          <NotifySave editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit}  formData={formData}/>
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable<ProductTypeItem>
          title="รายการข้อมูลที่บันทึกแล้ว"
          subtitle={`${pagination.totalItems} รายการ`}
          icon={FaPencil}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
          headerActions={
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto items-stretch sm:items-center">
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหารหัส, ชื่อประเภท, หมายเหตุ..."
              />
              </div>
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
      )}
    </div>
  );
};

export default ProductSetup;
