import { FaFlag } from 'react-icons/fa6';
import SearchFilter from '../../../shared/components/SearchFilter';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import ActionButtons from '../../shared/components/ActionButtons';
import type { StatusItem, StatusFormData } from '../types';
import { STATUS_MOCK_DATA, STATUS_INITIAL_FORM } from '../mocks/status.mocks';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const StatusSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField, setItems,
    pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<StatusItem, StatusFormData>({
    initialData: STATUS_MOCK_DATA,
    initialForm: STATUS_INITIAL_FORM,
    idField: 'status_id',
    searchFields: ['status_id', 'status_name', 'warehouse_id'],
    toFormData: (item) => ({
      status_name: item.status_name,
      warehouse_id: item.warehouse_id,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      status_id: id,
      status_name: form.status_name,
      warehouse_id: form.warehouse_id,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.status_name || !form.warehouse_id ? 'กรุณากรอกชื่อสถานะ และ Warehouse ID' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบสถานะนี้?',
    entityLabel: 'สถานะสินค้า',
  });

  const columns: ColumnDefinition<StatusItem>[] = [
    {
      header: 'Status ID',
      key: 'status_id',
      width: '25%',
    },
    {
      header: 'ชื่อสถานะ',
      key: 'status_name',
    },
    {
      header: 'Warehouse ID',
      key: 'warehouse_id',
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '150px',
      render: (item) => (
        <IsActive value={item.isActive !== false} onChange={(v) => {
          setItems((prev: StatusItem[]) => prev.map(it =>
            it.status_id === item.status_id ? { ...it, is_active: v, isActive: v } : it
          ));
        }} />
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '120px',
      render: (item) => (
        <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.status_id)} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader title="สถานะสินค้า" subtitle="จัดการข้อมูลสถานะสินค้าที่ใช้ในระบบ" icon={FaFlag} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="ชื่อสถานะ" placeholder="เช่น พร้อมจำหน่าย" required
              value={formData.status_name}
              onChange={(v) => updateField('status_name', v as string)}
            />
            <FormInput
              label="Warehouse ID" placeholder="เช่น 1" required type="number"
              value={formData.warehouse_id}
              onChange={(v) => updateField('warehouse_id', Number(v))}
            />
          </div>
          <div className="mt-4">
            <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
          </div>
          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      <DashboardMainTable<StatusItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="สถานะสินค้า"
        icon={FaFlag}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
        headerActions={
          <>
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหา status_id, ชื่อสถานะ, warehouse_id..." />
            {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}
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

export default StatusSetup;
