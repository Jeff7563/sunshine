import { FaRuler } from 'react-icons/fa6';
import FormInput from '@/components/setup/FormInput';
import FormSection from '@/components/setup/FormSection';
import IsActive from '@/components/setup/IsActive';
import { DashboardMainTable } from '@/components';
import SetupPageHeader from '@/components/setup/SetupPageHeader';
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from '@/components/setup/ActionButtons';
import SearchFilter from '@/components/setup/SearchFilter';
import { useProductUnitPage, type UnitItem } from '@/regionAPI/pd/pd_product_unit_item/controller';

const UnitPage = () => {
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
    loading,
    error,
  } = useProductUnitPage();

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
            }}
            onDelete={() => handleDelete(item.unit_id)}
          />
        </div>
      ),
    },
  ];

  const handleCancelForm = () => {
    resetForm();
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

      <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'เพิ่มหน่วยนับใหม่'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="ชื่อรหัสหน่วยนับ"
              placeholder="เช่น BOX, PCS, CAR"
              value={formData.unit_code}
              onChange={(v) => updateField('unit_code', v as string)}
              required
            />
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

          <NotifySave editingId={editingId} onCancel={handleCancelForm} onSubmit={handleSubmit}  formData={formData}/>
      </FormSection>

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
