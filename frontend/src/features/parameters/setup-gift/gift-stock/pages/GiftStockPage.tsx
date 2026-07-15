import { FaGift } from 'react-icons/fa6';
import FormInput from '@/components/setup/FormInput';
import FormSection from '@/components/setup/FormSection';
import IsActive from '@/components/setup/IsActive';
import { DashboardMainTable } from '@/components';
import SetupPageHeader from '@/components/setup/SetupPageHeader';
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from '@/components/setup/ActionButtons';
import SearchFilter from '@/components/forms/SearchBar';
import SegmentedControl from '@/components/forms/SegmentedControl';
import LookupInput from '@/components/forms/LookupInput';
import type { ColumnDefinition } from '@/components';
import { useGiftStockPage } from '@/regionAPI/pr/pr_gift_stock/controller';
import type { GiftStockItem } from '@/regionAPI/pr/pr_gift_stock/types';
import { usePdProductUnitItem } from '@/regionAPI/pd/pd_product_unit_item/queries';

const PAYMENT_TYPE_OPTIONS = [
  { label: 'ดาวน์', value: 'down' as const },
  { label: 'ผ่อน', value: 'installment' as const },
];

const GiftStockPage = () => {
  const { data: unitData } = usePdProductUnitItem();
  const unitColumns = [
    { key: 'pd_product_unit_item_code', label: 'รหัสหน่วยนับ', width: '30%' },
    { key: 'pd_product_unit_item_name', label: 'ชื่อหน่วยนับ' },
  ];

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
  } = useGiftStockPage();

  const resolvedUnitName =
    formData.unit_name ||
    unitData?.find((unit) => unit.pd_product_unit_item_id === formData.unit_id)
      ?.pd_product_unit_item_name ||
    '';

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
      header: 'หน่วยนับ',
      key: 'unit_name',
      render: (item: GiftStockItem) => {
        const name = item.unit_name ||
          unitData?.find((u) => u.pd_product_unit_item_id === item.unit_id)?.pd_product_unit_item_name;
        return name ?? '-';
      },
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

      {error && (
        <div className="rounded-md bg-red-50 p-4 text-red-700 text-sm">
          เกิดข้อผิดพลาด: {error}
        </div>
      )}

      <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-6">
            <FormInput
              label="รหัสของแถม"
              placeholder="เช่น GIFT001"
              value={formData.freebie_code}
              onChange={(v) => updateField('freebie_code', v as string)}
              required
            />
          </div>

          <div className="md:col-span-6">
            <FormInput
              label="ชื่อของแถม"
              placeholder="เช่น หมวกกันน็อค"
              value={formData.freebie_name}
              onChange={(v) => updateField('freebie_name', v as string)}
              required
            />
          </div>

          <div className="md:col-span-3">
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
          </div>

          <div className="md:col-span-3">
            <LookupInput
              label="หน่วยนับ"
              placeholder="เลือกหน่วยนับ"
              value={resolvedUnitName}
              displayValue={resolvedUnitName}
              onSelect={(item: any) => {
                updateField('unit_id', item.pd_product_unit_item_id);
                updateField('unit_name', item.pd_product_unit_item_name);
              }}
              lookupColumns={unitColumns}
              lookupData={unitData || []}
              lookupTitle="เลือกหน่วยนับ"
            />
          </div>

          <div className="md:col-span-6">
            <SegmentedControl
              label="ประเภทชำระเงิน"
              options={PAYMENT_TYPE_OPTIONS}
              value={formData.payment_type}
              onChange={(v) => updateField('payment_type', v as 'down' | 'installment')}
            />
          </div>
        </div>

        <div className="mt-4">
          <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
        </div>

        <NotifySave editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit}  formData={formData}/>
      </FormSection>

      <DashboardMainTable<any>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ตั้งค่าของแถม"
        icon={FaGift}
        columns={columns}
        data={loading ? [] : pagination.pagedItems}
        emptyMessage={loading ? 'กำลังโหลด...' : searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา รหัสของแถม, ชื่อของแถม..."
            />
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
