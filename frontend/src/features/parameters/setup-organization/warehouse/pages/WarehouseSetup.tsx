import { TbBuildingWarehouse } from 'react-icons/tb';
import { FaWarehouse } from 'react-icons/fa6';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import IsActive from '../../../shared/components/IsActive';
import DashboardMainTable from '@/components/DashboardMainTable';
import LookupInput from '@/components/LookupInput';
import type { ColumnDefinition } from '@/components/DashboardMainTable';

import { useSetupCrud } from '@/features/parameters/setup-product/shared/hooks/useSetupCrud';
import SetupAddButton from '@/features/parameters/setup-product/shared/components/SetupAddButton';
import SetupFormActions from '@/features/parameters/setup-product/shared/components/SetupFormActions';
import ActionButtons from '@/features/parameters/shared/components/ActionButtons';

import type { WarehouseItem, WarehouseFormData } from '../types';
import type { BranchItem } from '@/features/parameters/setup-organization/branch/types';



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
    initialData: UI_WAREHOUSES as any,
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
      branch_name: UI_BRANCHES.find((b: BranchItem) => b.branch_id === Number(form.branch_id))?.branch_name || '???????????',
    }),
    validate: (form: WarehouseFormData) => (!form.branch_id || !form.warehouse_code ? '?????????????????????????????' : null),
    deleteConfirmText: '????????????????????????????????????',
    entityLabel: '??????????',
  });

  const columns: ColumnDefinition<WarehouseItem>[] = [
    {
      header: '????????',
      key: 'warehouse_code',
      width: '15%',
    },
    {
      header: '??????????????',
      key: 'warehouse_name',
      width: '25%',
    },
    {
      header: '?????????????',
      key: 'branch_name',
      width: '25%',
      render: (item: WarehouseItem) => item.branch_name || '-',
    },
    {
      header: '??????????',
      key: 'warehouse_type',
      width: '15%',
      render: (item: WarehouseItem) => (item.warehouse_type === 'available_for_sale' ? '????????' : '???????????????'),
    },
    {
      header: '?????',
      align: 'center',
      width: '120px',
      render: (item: WarehouseItem) => (
        <IsActive value={!!item.is_active} onChange={() => {}} />
      ),
    },
    {
      header: '??????',
      align: 'center',
      width: '120px',
      render: (item: WarehouseItem) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const getBranchDisplay = (branchId: number | string) => {
    const branch = UI_BRANCHES.find((b: BranchItem) => b.branch_id === Number(branchId));
    return branch ? `${branch.branch_code} - ${branch.branch_name}` : '';
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="????????????????"
        subtitle="???????????????????????????????????????????"
        icon={FaWarehouse}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? '?????????????????????' : '???????????????????'}
          icon={TbBuildingWarehouse}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <LookupInput
              label="????"
              placeholder="?????????..."
              required
              value={String(formData.branch_id)}
              displayValue={getBranchDisplay(formData.branch_id)}
              onSelect={(item: any) => updateField('branch_id', item.branch_id)}
              onChange={() => {}}
              lookupTitle="?????????"
              lookupColumns={[
                { key: 'branch_code', label: '????????', width: '30%' },
                { key: 'branch_name', label: '????????', width: '70%' }
              ]}
              lookupData={UI_BRANCHES as any}
            />
            <FormInput
              label="????????"
              placeholder="???? W01"
              required
              value={formData.warehouse_code}
              onChange={(v: string | number | boolean) => updateField('warehouse_code', v as string)}
            />
            <FormInput
              label="??????????????"
              placeholder="???? ???????????????"
              required
              value={formData.warehouse_name}
              onChange={(v: string | number | boolean) => updateField('warehouse_name', v as string)}
            />
             <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">??????????</label>
              <select
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-orangeUKH transition-all"
                value={formData.warehouse_type}
                onChange={(e) => updateField('warehouse_type', e.target.value as any)}
              >
                <option value="available_for_sale">???????? (Available for Sale)</option>
                <option value="storage_only">??????????????? (Storage Only)</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <IsActive
              value={!!formData.is_active}
              onChange={(v: boolean) => updateField('is_active', v)}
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
        title="????????????????"
        subtitle="???????????????????????"
        icon={FaWarehouse}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? '???????????????????' : '???????????'}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="?????????, ????????, ????..."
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
