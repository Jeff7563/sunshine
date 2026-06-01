import { TbCash, TbList } from 'react-icons/tb';
import { FaCashRegister } from 'react-icons/fa6';
import FormInput from '../../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { DashboardMainTable } from '@/components';
import { LookupInput } from '@/components';
import type { ColumnDefinition  } from '@/components';
import { useSetupCrud } from '../../../setup-product/shared/hooks/useSetupCrud';
import SetupFormActions from '../../../setup-product/shared/components/SetupFormActions';
import ActionButtons from '../../../shared/components/ActionButtons';
import type { CashierRegisterItem, CashierRegisterFormData, BranchLookup } from '../types';
import SetupAddButton from '../../../shared/components/SetupAddButton';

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
    validate: (form: CashierRegisterFormData) => (!form.register_id || !form.register_name || !form.branch_id ? 'กรุณากรอกข้อมูลที่จำเป็น' : null),
    deleteConfirmText: 'คุณต้องการลบข้อมูลนี้ใช่หรือไม่',
    entityLabel: 'แคชเชียร์',
  });

  const columns: ColumnDefinition<CashierRegisterItem>[] = [
    {
      header: 'รหัสแคชเชียร์',
      key: 'register_id',
      width: '15%',
    },
    {
      header: 'ชื่อแคชเชียร์',
      key: 'register_name',
      width: '30%',
    },
    {
      header: 'สาขา',
      key: 'branch_name',
      width: '25%',
      render: (item) => item.branch_name || '-',
    },
    {
      header: 'สถานะ',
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
      header: 'จัดการ',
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
    <div className="min-h-screen flex flex-col bg-gray-50">
      <SetupPageHeader
        title="ทะเบียนแคชเชียร์"
        subtitle="Setup ข้อมูลทะเบียนแคชเชียร์ - จัดการข้อมูลทะเบียนแคชเชียร์"
        icon={FaCashRegister}
      />

      {/* Full‑screen overlay for the form */}
      {(showForm || editingId !== null) && (
        <div className="fixed inset-0 bg-gray-50 z-[60] flex flex-col w-screen h-screen overflow-hidden">
          <div className="flex-1 overflow-auto p-4 md:p-8 w-full max-w-7xl mx-auto">
            <FormSection
              id="form-section"
              title={editingId !== null ? 'แก้ไขข้อมูลแคชเชียร์' : 'เพิ่มข้อมูลแคชเชียร์ใหม่'}
              icon={TbCash}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <LookupInput
                  label="สาขา"
                  placeholder="เลือกสาขา..."
                  required
                  value={String(formData.branch_id)}
                  displayValue={getBranchDisplay(formData.branch_id)}
                  onSelect={(item) =>
                    updateField("branch_id", String((item as any).branch_id))
                  }
                  onChange={() => {}}
                  lookupTitle="ค้นหาสาขา"
                  lookupColumns={[
                    { key: 'branch_code', label: 'รหัสสาขา', width: '30%' },
                    { key: 'branch_name', label: 'ชื่อสาขา', width: '70%' }
                  ]}
                  lookupData={UI_BRANCHES as any}
                />
                <FormInput
                  label="รหัสแคชเชียร์"
                  placeholder="เช่น CS01"
                  required
                  value={formData.register_id}
                  onChange={(v) => updateField("register_id", v as string)}
                />
                <FormInput
                  label="ชื่อแคชเชียร์"
                  placeholder="ระบุชื่อแคชเชียร์"
                  required
                  value={formData.register_name}
                  onChange={(v) => updateField("register_name", v as string)}
                />
              </div>
              <div className="mt-4 flex justify-between items-center border-t pt-4 px-4 pb-4">
                <IsActive
                  value={!!formData.is_active}
                  onChange={(v) => updateField("is_active", v)}
                />
                <SetupFormActions
                  editingId={editingId}
                  onCancel={resetForm}
                  onSubmit={handleSubmit}
                />
              </div>
            </FormSection>
          </div>
        </div>
      )}

      {/* Main table stays behind the overlay */}
      <div className="flex-1 p-4">
        <DashboardMainTable<CashierRegisterItem>
        title="รายการทะเบียนแคชเชียร์"
        subtitle="รายการข้อมูลทะเบียนแคชเชียร์"
        icon={TbList}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่มีข้อมูล'}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อแคชเชียร์, สาขา..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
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
    </div>
  );
};

export default CashierRegisterPage;
