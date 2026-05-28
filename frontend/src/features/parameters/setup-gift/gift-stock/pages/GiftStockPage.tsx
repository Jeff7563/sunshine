import { FaGift } from 'react-icons/fa6';
import FormInput from '@/features/parameters/shared/components/FormInput';
import FormSection from '@/features/parameters/shared/components/FormSection';
import IsActive from '../../../shared/components/IsActive';
import { DashboardMainTable } from '@/components';
import type { ColumnDefinition } from '@/components';
import { useSetupCrud } from '../../../setup-product/shared/hooks/useSetupCrud';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import SetupAddButton from '@/features/parameters/shared/components/SetupAddButton';
import SetupFormActions from '@/features/parameters/setup-product/shared/components/SetupFormActions';
import ActionButtons from '@/features/parameters/shared/components/ActionButtons';
import SearchFilter from '@/components/forms/SearchBar';
import SegmentedControl from '@/components/forms/SegmentedControl';
import type { GiftStockFormData, GiftStockItem,  } from '@/features/parameters/setup-gift/gift-stock/types';


const GIFT_STOCK_INITIAL_FORM: GiftStockFormData = {
  freebie_code: '',
  freebie_name: '',
  quantity: '',
  payment_type: 'down',
  is_active: true,
};

const PAYMENT_TYPE_OPTIONS = [
  { label: 'ดาวน์', value: 'down' as const },
  { label: 'ผ่อน', value: 'installment' as const },
];

const GiftStockPage = () => {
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
  } = useSetupCrud<GiftStockItem, GiftStockFormData>({
    initialData: [],
    initialForm: GIFT_STOCK_INITIAL_FORM,
    idField: 'freebie_id',
    searchFields: ['freebie_id', 'freebie_code', 'freebie_name', 'payment_type'],
    toFormData: (item) => ({
      freebie_code: item.freebie_code,
      freebie_name: item.freebie_name,
      quantity: item.quantity ?? 0,
      payment_type: item.payment_type ?? 'down',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      freebie_id: id,
      freebie_code: form.freebie_code,
      freebie_name: form.freebie_name,
      quantity: form.quantity === '' ? 0 : form.quantity,
      payment_type: form.payment_type,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.freebie_code || !form.freebie_name) return 'กรุณากรอกรหัสของแถมและชื่อของแถม';
      return null;
    },
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบของแถมนี้?',
    entityLabel: 'ของแถม',
  });

  const columns: ColumnDefinition<GiftStockItem>[] = [
    {
      header: 'ID',
      key: 'freebie_id',
      width: '10%',
    },
    {
      header: 'รหัสของแถม',
      key: 'freebie_code',
    },
    {
      header: 'ชื่อของแถม',
      key: 'freebie_name',
    },
    {
      header: 'จำนวน',
      key: 'quantity',
      render: (item: GiftStockItem) => item.quantity ?? '-',
    },
    {
      header: 'ประเภทชำระเงิน',
      key: 'payment_type',
      render: (item: GiftStockItem) => {
        const label = PAYMENT_TYPE_OPTIONS.find((opt) => opt.value === item.payment_type)?.label;
        return label ?? '-';
      },
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '10%',
      render: (item: GiftStockItem) => (
        <span className={item.is_active !== false ? 'text-green-600' : 'text-red-600'}>
          {item.is_active !== false ? 'เปิด' : 'ปิด'}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '120px',
      render: (item: GiftStockItem) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.freebie_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ตั้งค่าของแถม"
        icon={FaGift}
      />

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="รหัสของแถม"
              placeholder="เช่น GIFT001"
              value={formData.freebie_code}
              onChange={(v) => updateField('freebie_code', v as string)}
              required
            />

            <FormInput
              label="ชื่อของแถม"
              placeholder="เช่น หมวกกันน็อค"
              value={formData.freebie_name}
              onChange={(v) => updateField('freebie_name', v as string)}
              required
            />

            <FormInput
              label="จำนวน"
              placeholder="เช่น 100"
              type="number"
              value={String(formData.quantity)}
              onChange={(value) => {
                const parsed = Number(value);
                updateField('quantity', Number.isNaN(parsed) ? 0 : parsed);
              }}
            />

            <SegmentedControl
              label="ประเภทชำระเงิน"
              options={PAYMENT_TYPE_OPTIONS}
              value={formData.payment_type}
              onChange={(v) => updateField('payment_type', v as 'down' | 'installment')}
            />
          </div>

          <div className="mt-4">
            <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
          </div>

          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      <DashboardMainTable<any>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ตั้งค่าของแถม"
        icon={FaGift}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา รหัสของแถม, ชื่อของแถม..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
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

export default GiftStockPage;