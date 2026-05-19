import { TbBuilding } from 'react-icons/tb';
import { FaBuilding } from 'react-icons/fa6';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import IsActive from '../../../shared/components/IsActive';
import DashboardMainTable from '@/components/DashboardMainTable';
import type { ColumnDefinition } from '@/components/DashboardMainTable';

import { useSetupCrud } from '@/features/parameters/setup-product/shared/hooks/useSetupCrud';
import SetupAddButton from '@/features/parameters/setup-product/shared/components/SetupAddButton';
import SetupFormActions from '@/features/parameters/setup-product/shared/components/SetupFormActions';
import ActionButtons from '@/features/parameters/shared/components/ActionButtons';

import type { BranchItem, BranchFormData } from '../types';

const BranchSetup = () => {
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
  } = useSetupCrud<BranchItem, BranchFormData>({
    initialData: UI_BRANCHES as any,
    initialForm: INITIAL_BRANCH_FORM as any,
    idField: 'branch_id',
    searchFields: ['branch_code', 'branch_name', 'province'],
    toFormData: (item: BranchItem) => ({
      branch_code: item.branch_code,
      branch_name: item.branch_name,
      address: item.address ?? '',
      org_type: item.org_type ?? '',
      company_name: item.company_name ?? '',
      branch_order: item.branch_order ?? '',
      branch_code_short: item.branch_code_short ?? '',
      province: item.province ?? '',
      phone_number: item.phone_number ?? '',
      email: item.email ?? '',
      is_active: item.is_active ?? true,
    }),
    toItem: (form: BranchFormData, id: number) => ({
      id,
      branch_id: id,
      ...form,
      branch_order: Number(form.branch_order) || 0,
    }),
    validate: (form: BranchFormData) => (!form.branch_code || !form.branch_name ? '????????????????????????' : null),
    deleteConfirmText: '??????????????????????????????',
    entityLabel: '????',
  });

  const columns: ColumnDefinition<BranchItem>[] = [
    {
      header: '????????',
      key: 'branch_code',
      width: '12%',
    },
    {
      header: '????????',
      key: 'branch_name',
      width: '15%',
    },
    {
      header: '???????????',
      key: 'address',
      width: '18%',
      render: (item: BranchItem) => item.address || '-',
    },
    {
      header: '????????????',
      key: 'org_type',
      width: '10%',
      render: (item: BranchItem) => item.org_type || '-',
    },
    {
      header: '???????',
      key: 'province',
      width: '10%',
      render: (item: BranchItem) => item.province || '-',
    },
    {
      header: '?????',
      align: 'center',
      width: '120px',
      render: (item: BranchItem) => (
        <IsActive value={!!item.is_active} onChange={() => {}} />
      ),
    },
    {
      header: '??????',
      align: 'center',
      width: '120px',
      render: (item: BranchItem) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.branch_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="????????????????"
        subtitle="????????????????????????????????????????"
        icon={FaBuilding}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? '???????????????' : '???????????????????'}
          icon={TbBuilding}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="????????"
              placeholder="???? BR001"
              required
              value={formData.branch_code}
              onChange={(v: string | number | boolean) => updateField('branch_code', v as string)}
            />
            <FormInput
              label="????????"
              placeholder="???? ????????????????"
              required
              value={formData.branch_name}
              onChange={(v: string | number | boolean) => updateField('branch_name', v as string)}
            />
             <FormInput
              label="???????"
              placeholder="???? HQ"
              value={formData.branch_code_short}
              onChange={(v: string | number | boolean) => updateField('branch_code_short', v as string)}
            />
            <FormInput
              label="????????????"
              placeholder="???? ???????????? / ????"
              value={formData.org_type}
              onChange={(v: string | number | boolean) => updateField('org_type', v as string)}
            />
            <FormInput
              label="??????????"
              placeholder="??????????????"
              value={formData.company_name}
              onChange={(v: string | number | boolean) => updateField('company_name', v as string)}
            />
             <FormInput
              label="???????"
              placeholder="???? ?????????????"
              value={formData.province}
              onChange={(v: string | number | boolean) => updateField('province', v as string)}
            />
            <div className="lg:col-span-2">
              <FormInput
                label="???????"
                placeholder="?????????????????????????"
                value={formData.address}
                type="textarea"
                rows={2}
                onChange={(v: string | number | boolean) => updateField('address', v as string)}
              />
            </div>
             <div className="grid grid-cols-2 gap-4">
               <FormInput
                label="????????"
                placeholder="???? 02-xxx-xxxx"
                value={formData.phone_number}
                onChange={(v: string | number | boolean) => updateField('phone_number', v as string)}
              />
               <FormInput
                label="?????"
                placeholder="example@mail.com"
                value={formData.email}
                onChange={(v: string | number | boolean) => updateField('email', v as string)}
              />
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

      <DashboardMainTable<BranchItem>
        title="??????????"
        subtitle="??????????????????????????"
        icon={FaBuilding}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? '???????????????????' : '???????????'}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="?????????, ????????, ???????..."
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

export default BranchSetup;
