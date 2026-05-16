import { TbBuildingWarehouse } from 'react-icons/tb';
import { FaWarehouse } from 'react-icons/fa6';
<<<<<<< HEAD:frontend/src/features/parameters/setup-warehouse/pages/WarehouseSetup.tsx
import FormInput from '../../shared/components/FormInput';
import FormSection from '../../shared/components/FormSection';
import SearchFilter from '../../shared/components/SearchFilter';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import IsActive from '../../shared/components/IsActive';
import DashboardMainTable from '../../../../components/DashboardMainTable';
import LookupInput from '../../../../components/LookupInput';
import type { ColumnDefinition } from '../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../setup-product/shared/hooks/useSetupCrud';
import SetupAddButton from '../../setup-product/shared/components/SetupAddButton';
import SetupFormActions from '../../setup-product/shared/components/SetupFormActions';
import ActionButtons from '../../setup-product/shared/components/ActionButtons';
import type { WarehouseItem, WarehouseFormData } from '../types';
import { MOCK_WAREHOUSES, MOCK_BRANCHES, INITIAL_WAREHOUSE_FORM } from '../../../../mocks';
=======
import { Alert } from '../../../../../utils/sweetalert';
import LookupInput from '../../../../../components/LookupInput';
import type { LookupColumn } from '../../../../../components/LookupModal';

import FormInput from '../../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { warehouseApi } from '../services/warehouseApi';
import type { WarehouseFormData, WarehouseItem, WarehouseType } from '../types';
import type { BranchItem } from '../branch/types';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import { filterItems } from '../../../shared/utils/filterUtils';

const defaultFormData: WarehouseFormData = {
  warehouse_code: '',
  warehouse_name: '',
  branch_id: 0,
  branch_name: '',
  warehouse_type: 'available_for_sale',
  remarks: '',
  is_active: true,
};

const WAREHOUSE_TYPE_LABELS: Record<WarehouseType, string> = {
  available_for_sale: 'ขายสินค้าได้',
  storage_only: 'โกดังเก็บของ',
};

const WAREHOUSE_TYPE_DESCRIPTIONS: Record<WarehouseType, string> = {
  available_for_sale: 'สำหรับคลังสินค้าที่สามารถทำรายการขายได้โดยตรง',
  storage_only: 'สำหรับคลังสินค้าที่ใช้เก็บสินค้าเท่านั้น (ไม่ใช้ขาย)',
};

// Branch lookup columns for LookupModal
const branchLookupColumns: LookupColumn[] = [
  { key: 'branch_code', label: 'รหัสสาขา' },
  { key: 'branch_name', label: 'ชื่อสาขา' },
];

// Get display text for branch code
const getBranchDisplay = (code: string, branches: BranchItem[]): string => {
  if (!code) return '';
  const selected = branches.find((item) => String(item.branch_id) === code);
  if (!selected) return code;
  return `${selected.branch_code} - ${selected.branch_name}`;
};
>>>>>>> 3771caa38b64d21df4592d9b0ba3dd05d31fdfc3:frontend/src/features/parameters/setup-organization/warehouse/pages/WarehouseSetup.tsx

const WarehouseSetup = () => {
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
  } = useSetupCrud<WarehouseItem, WarehouseFormData>({
    initialData: MOCK_WAREHOUSES as any,
    initialForm: INITIAL_WAREHOUSE_FORM as any,
    idField: 'id',
    searchFields: ['warehouse_code', 'warehouse_name', 'branch_name'],
    toFormData: (item: WarehouseItem) => ({
      branch_id: item.branch_id,
      warehouse_code: item.warehouse_code,
      warehouse_name: item.warehouse_name,
      warehouse_type: item.warehouse_type || 'available_for_sale',
      remarks: item.remarks ?? '',
      is_active: item.is_active ?? true,
    }),
    toItem: (form: WarehouseFormData, id: number) => ({
      id,
      branch_id: Number(form.branch_id),
      warehouse_code: form.warehouse_code,
      warehouse_name: form.warehouse_name,
      warehouse_type: form.warehouse_type,
      is_active: form.is_active ?? true,
      branch_name: MOCK_BRANCHES.find(b => b.branch_id === Number(form.branch_id))?.branch_name || 'ไม่ทราบสาขา',
    }),
    validate: (form: WarehouseFormData) => (!form.branch_id || !form.warehouse_code ? 'กรุณาเลือกสาขาและระบุรหัสคลัง' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบคลังสินค้านี้?',
    entityLabel: 'คลังสินค้า',
  });

  const columns: ColumnDefinition<WarehouseItem>[] = [
    {
      header: 'รหัสคลัง',
      key: 'warehouse_code',
      width: '15%',
    },
    {
      header: 'ชื่อคลังสินค้า',
      key: 'warehouse_name',
      width: '25%',
    },
    {
      header: 'สาขาที่สังกัด',
      key: 'branch_name',
      width: '25%',
      render: (item) => item.branch_name || '-',
    },
    {
      header: 'ประเภทคลัง',
      key: 'warehouse_type',
      width: '15%',
      render: (item) => (item.warehouse_type === 'available_for_sale' ? 'พร้อมขาย' : 'จัดเก็บเท่านั้น'),
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '120px',
      render: (item) => (
        <IsActive value={!!item.is_active} onChange={() => {}} />
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '120px',
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const getBranchDisplay = (branchId: number | string) => {
    const branch = MOCK_BRANCHES.find(b => b.branch_id === Number(branchId));
    return branch ? `${branch.branch_code} - ${branch.branch_name}` : '';
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="จัดการคลังสินค้า"
        subtitle="จัดการข้อมูลคลังสินค้าและจุดจัดเก็บรถในระบบ"
        icon={FaWarehouse}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? 'แก้ไขข้อมูลคลังสินค้า' : 'เพิ่มคลังสินค้าใหม่'}
          icon={TbBuildingWarehouse}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <LookupInput
              label="สาขา"
              placeholder="เลือกสาขา..."
              required
              value={String(formData.branch_id)}
              displayValue={getBranchDisplay(formData.branch_id)}
              onSelect={(item) => updateField('branch_id', (item as any).branch_id)}
              onChange={() => {}}
              lookupTitle="เลือกสาขา"
              lookupColumns={[
                { key: 'branch_code', label: 'รหัสสาขา', width: '30%' },
                { key: 'branch_name', label: 'ชื่อสาขา', width: '70%' }
              ]}
              lookupData={MOCK_BRANCHES as any}
            />
            <FormInput
              label="รหัสคลัง"
              placeholder="เช่น W01"
              required
              value={formData.warehouse_code}
              onChange={(v) => updateField('warehouse_code', v as string)}
            />
            <FormInput
              label="ชื่อคลังสินค้า"
              placeholder="เช่น คลังหลักฝ่ายขาย"
              required
              value={formData.warehouse_name}
              onChange={(v) => updateField('warehouse_name', v as string)}
            />
             <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">ประเภทคลัง</label>
              <select
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-orangeUKH transition-all"
                value={formData.warehouse_type}
                onChange={(e) => updateField('warehouse_type', e.target.value as any)}
              >
                <option value="available_for_sale">พร้อมขาย (Available for Sale)</option>
                <option value="storage_only">จัดเก็บเท่านั้น (Storage Only)</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <IsActive
              value={!!formData.is_active}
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

      <DashboardMainTable<WarehouseItem>
        title="รายการคลังสินค้า"
        subtitle="คลังสินค้าทั้งหมดในระบบ"
        icon={FaWarehouse}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อคลัง, สาขา..."
            />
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

export default WarehouseSetup;
