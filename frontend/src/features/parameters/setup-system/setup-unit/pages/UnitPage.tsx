import { useEffect, useState } from 'react';
import { FaRuler } from 'react-icons/fa6';
import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import IsActive from '../../../shared/components/IsActive';
import { DashboardMainTable } from '@/components';
import { useSetupCrud } from '../../../setup-product/shared/hooks/useSetupCrud';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import SetupAddButton from '@/features/parameters/shared/components/SetupAddButton';
import SetupFormActions from '../../../setup-product/shared/components/SetupFormActions';
import ActionButtons from '../../../shared/components/ActionButtons';
import SearchFilter from '../../../shared/components/SearchFilter';
import { usePdProductUnitItem } from '@/regionAPI/pd/pd_product_unit_item';
import type { UnitFormData } from '../types';

// ต้องมี id เพื่อให้ DashboardMainTable รับได้
interface UnitItem {
  id: number;
  unit_id: number;
  unit_name: string;
  unit_code: string;
  is_active?: boolean;
}

const UNIT_INITIAL_FORM: UnitFormData = {
  unit_name: '',
  is_active: true,
};

const UnitPage = () => {
  const {
    data: apiData,
    loading,
    error,
    refetch,
    createUnitItem,
    updateUnitItem,
    deleteUnitItem,
  } = usePdProductUnitItem();

  const [showForm, setShowForm] = useState(false);

  const {
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    setItems,
  } = useSetupCrud<UnitItem, UnitFormData>({
    initialData: [],
    initialForm: UNIT_INITIAL_FORM,
    idField: 'unit_id',
    searchFields: ['unit_id', 'unit_name', 'unit_code'],
    toFormData: (item: UnitItem) => ({
      unit_name: item.unit_name,
      is_active: item.is_active ?? true,
    }),
    toItem: (form: UnitFormData, id: number) => ({
      id,
      unit_id: id,
      unit_name: form.unit_name,
      unit_code: form.unit_name.toUpperCase().replace(/\s+/g, '_'),
      is_active: form.is_active,
    }),
    validate: (form: UnitFormData) => {
      if (!form.unit_name) return 'กรุณากรอกชื่อหน่วยนับ';
      return null;
    },
    deleteConfirmText: 'คุณต้องการลบหน่วยนับนี้ใช่ไหม?',
    entityLabel: 'หน่วยนับ',
    onSave: async (form: UnitFormData, id: number | null) => {
      const payload = {
        pd_product_unit_item_code: form.unit_name.toUpperCase().replace(/\s+/g, '_'),
        pd_product_unit_item_name: form.unit_name,
      };
      if (id !== null) {
        await updateUnitItem(id, payload);
      } else {
        await createUnitItem(payload);
      }
      await refetch();
      setShowForm(false);
    },
    onDelete: async (id: number) => {
      await deleteUnitItem(id);
      await refetch();
    },
  });

  // Sync ข้อมูลจาก API เข้า items ของ useSetupCrud
  useEffect(() => {
    if (!loading) {
      const mapped: UnitItem[] = apiData.map((item) => ({
        id: item.pd_product_unit_item_id,
        unit_id: item.pd_product_unit_item_id,
        unit_name: item.pd_product_unit_item_name,
        unit_code: item.pd_product_unit_item_code,
        is_active: true,
      }));
      setItems(mapped);
    }
  }, [apiData, loading]);

  const columns = [
    {
      header: 'ID',
      key: 'unit_id',
      width: '10%',
    },
    {
      header: 'รหัส',
      key: 'unit_code',
      width: '20%',
    },
    {
      header: 'ชื่อหน่วยนับ',
      key: 'unit_name',
    },
    {
      header: 'จัดการ',
      align: 'center' as const,
      width: '120px',
      render: (item: UnitItem) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => {
              handleEdit(item);
              setShowForm(true);
            }}
            onDelete={() => handleDelete(item.unit_id)}
          />
        </div>
      ),
    },
  ];

  const handleCancelForm = () => {
    resetForm();
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="Setup หน่วยนับ"
        subtitle="จัดการข้อมูลหน่วยนับที่ใช้งานในระบบ"
        icon={FaRuler}
      />

      {error && (
        <div className="rounded-md bg-red-50 p-4 text-red-700 text-sm">
          เกิดข้อผิดพลาด: {error}
        </div>
      )}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'เพิ่มหน่วยนับใหม่'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="ชื่อหน่วยนับ"
              placeholder="เช่น คัน, กล่อง, ชิ้น"
              value={formData.unit_name}
              onChange={(v) => updateField('unit_name', v as string)}
              required
            />
          </div>

          <div className="mt-4">
            <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
          </div>

          <SetupFormActions editingId={editingId} onCancel={handleCancelForm} onSubmit={handleSubmit}  formData={formData}/>
        </FormSection>
      )}

      <DashboardMainTable<UnitItem>
        title="Setup หน่วยนับ"
        subtitle="จัดการข้อมูลหน่วยนับที่ใช้งานในระบบ"
        icon={FaRuler}
        columns={columns}
        data={loading ? [] : pagination.pagedItems}
        emptyMessage={loading ? 'กำลังโหลด...' : searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ยังไม่มีข้อมูล'}
        headerActions={
          <>
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหา id, ชื่อหน่วยนับ..." />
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

export default UnitPage;