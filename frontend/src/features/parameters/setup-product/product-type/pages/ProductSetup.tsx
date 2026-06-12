import { FaPencil } from 'react-icons/fa6';
import { useState } from 'react';
import FormSection from '../../../../parameters/shared/components/FormSection';
import FormInput from '../../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import { DashboardMainTable } from '@/components';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from '../../shared/components/SetupFormActions';
import ActionButtons from '../../../shared/components/ActionButtons';
import SearchFilter from '../../../shared/components/SearchFilter';
import { usePdProductType } from '@/regionAPI/pd/pd_product_type/hook';
import type { PdProductTypeUpsertPayload, PdProductTypeRecord } from '@/regionAPI/pd/pd_product_type/types';
import type { ColumnDefinition } from '@/components';
import { Alert } from '@/utils/sweetalert';
import { usePagination } from '@/shared';
import { filterItems } from '../../../shared/utils/filterUtils';

// Local UI type derived from PdProductType
interface ProductTypeItem extends PdProductTypeRecord {
  id: number; // Added for UI components requiring unique id field
}

const INITIAL_PRODUCT_TYPE_FORM: PdProductTypeUpsertPayload = {
  name: '',
  remark: '',
  is_active: true,
};

const toProductTypeItem = (row: PdProductTypeRecord): ProductTypeItem => ({
  ...row,
  id: row.category_id,
});

interface ProductSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const ProductSetup = ({ hideTable = false, hideForm = false }: ProductSetupProps) => {
  const {
    data: typeRows,
    loading,
    error,
    createProductType,
    updateProductType,
    deleteProductType,
  } = usePdProductType();
  
  const items = typeRows.map(toProductTypeItem);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<PdProductTypeUpsertPayload>(INITIAL_PRODUCT_TYPE_FORM);

  const filteredItems = filterItems({
    items,
    searchTerm,
    searchFields: ['category_name', 'remark'] as (keyof ProductTypeItem)[],
  });

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  const handleSubmit = async () => {
    if (!formData.name) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกชื่อประเภทสินค้า');
      return;
    }

    try {
      if (editingId !== null) {
        await updateProductType(editingId, formData);
        Alert.success('อัพเดตสำเร็จ', 'ประเภทสินค้าถูกอัพเดตเรียบร้อยแล้ว');
      } else {
        await createProductType(formData);
        Alert.success('บันทึกสำเร็จ', 'ประเภทสินค้าถูกบันทึกเรียบร้อยแล้ว');
      }
      resetForm();
    } catch (err) {
      console.error('Error saving product type:', err);
      Alert.error('เกิดข้อผิดพลาด', err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลได้');
    }
  };

  const handleEdit = (item: ProductTypeItem) => {
    setEditingId(item.category_id);
    setFormData({
      name: item.category_name,
      remark: item.remark ?? '',
      is_active: item.is_active !== false,
    });
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?', 'ยืนยันการลบ').then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteProductType(id);
          Alert.success('ลบสำเร็จ', 'ประเภทสินค้าถูกลบเรียบร้อยแล้ว');
        } catch (err) {
          console.error('Error deleting product type:', err);
          Alert.error('เกิดข้อผิดพลาด', err instanceof Error ? err.message : 'ไม่สามารถลบข้อมูลได้');
        }
      }
    });
  };

  const resetForm = () => {
    setFormData(INITIAL_PRODUCT_TYPE_FORM);
    setEditingId(null);
  };

  const updateField = <K extends keyof PdProductTypeUpsertPayload>(
    key: K,
    value: PdProductTypeUpsertPayload[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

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
              label="ชื่อประเภทสินค้า"
              placeholder="เช่น เครื่องใช้ไฟฟ้า"
              value={formData.name || ''}
              onChange={(v) => updateField('name', v as string)}
              required
            />
            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับประเภทสินค้านี้..."
                type="textarea"
                rows={2}
                value={formData.remark || ''}
                onChange={(v) => updateField('remark', v as string)}
              />
            </div>
          </div>

          <div className="mt-4">
            <IsActive value={formData.is_active ?? true} onChange={(v) => updateField('is_active', v)} />
          </div>

          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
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
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหารหัส, ชื่อประเภท, หมายเหตุ..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มประเภทสินค้าใหม่"
                />
              )}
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
      )}
    </div>
  );
};

export default ProductSetup;
