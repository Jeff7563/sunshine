import { TbCash, TbList } from 'react-icons/tb';
import { FaCashRegister } from 'react-icons/fa6';
import FormInput from '../../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import LookupInput from '../../../../../components/LookupInput';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../../setup-product/shared/hooks/useSetupCrud';
import SetupAddButton from '../../../setup-product/shared/components/SetupAddButton';
import SetupFormActions from '../../../setup-product/shared/components/SetupFormActions';
import ActionButtons from '../../../shared/components/ActionButtons';
import type { CashierRegisterItem, CashierRegisterFormData, BranchLookup } from '../types';

const UI_CASHIERS: CashierRegisterItem[] = [];
const INITIAL_CASHIER_FORM: CashierRegisterFormData = {
  branch_id: '',
  branch_name: '',
  register_id: '',
  register_name: '',
  details: '',
  is_active: true,
};
const UI_BRANCHES: BranchLookup[] = [];

const CashierRegisterPage = () => {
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
  } = useSetupCrud<CashierRegisterItem, CashierRegisterFormData>({
    initialData: UI_CASHIERS as any,
    initialForm: INITIAL_CASHIER_FORM as any,
    idField: "cashier_register_id",
    searchFields: ["register_id", "register_name", "branch_name"],
    toFormData: (item: CashierRegisterItem) => ({
      branch_id: String(item.branch_id),
      branch_name: item.branch_name,
      register_id: item.register_id,
      register_name: item.register_name,
      details: item.details ?? "",
      is_active: item.is_active ?? true,
    }),
    toItem: (form: CashierRegisterFormData, id: number) => ({
      id,
      cashier_register_id: id,
      ...form,
      branch_id: String(form.branch_id),
    }),
    validate: (form: CashierRegisterFormData) => (!form.register_id || !form.register_name || !form.branch_id ? '?????????????????????????' : null),
    deleteConfirmText: '????????????????????????????????????',
    entityLabel: '??????????',
  });

  const columns: ColumnDefinition<CashierRegisterItem>[] = [
    {
      header: '??????????????',
      key: 'register_id',
      width: '15%',
    },
    {
      header: '??????????????',
      key: 'register_name',
      width: '30%',
    },
    {
      header: '????',
      key: 'branch_name',
      width: '25%',
      render: (item) => item.branch_name || '-',
    },
    {
      header: '?????',
      align: 'center',
      width: '120px',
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
      header: '??????',
      align: 'center',
      width: '120px',
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.cashier_register_id)}
        />
      ),
    },
  ];

  const getBranchDisplay = (branchId: number | string) => {
    const branch = UI_BRANCHES.find(b => b.branch_id === String(branchId));
    return branch ? `${branch.branch_code} - ${branch.branch_name}` : '';
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="??????????????"
        subtitle="????????????????????????????????????????????????"
        icon={FaCashRegister}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? '???????????????' : '???????????????????'}
          icon={TbCash}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <LookupInput
              label="????"
              placeholder="?????????..."
              required
              value={String(formData.branch_id)}
              displayValue={getBranchDisplay(formData.branch_id)}
              onSelect={(item) =>
                updateField("branch_id", String((item as any).branch_id))
              }
              onChange={() => {}}
              lookupTitle="?????????"
              lookupColumns={[
                { key: 'branch_code', label: '????????', width: '30%' },
                { key: 'branch_name', label: '????????', width: '70%' }
              ]}
              lookupData={UI_BRANCHES as any}
            />
            <FormInput
              label="??????????????"
              placeholder="???? CS01"
              required
              value={formData.register_id}
              onChange={(v) => updateField("register_id", v as string)}
            />
            <FormInput
              label="??????????????"
              placeholder="??????????????????"
              required
              value={formData.register_name}
              onChange={(v) => updateField("register_name", v as string)}
            />
          </div>
          <div className="mt-4">
            <IsActive
              value={!!formData.is_active}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>
          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      <DashboardMainTable<CashierRegisterItem>
        title="????????????????"
        subtitle="???????????????????????????"
        icon={TbList}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? '???????????????????' : '???????????'}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="?????????, ??????????????, ????..."
            />
            {!showForm && editingId === null && (
              <AddDataButton onClick={() => setShowForm(true)} />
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
    </div>
  );
};

export default CashierRegisterPage;
