import { useEffect, useMemo, useState, useRef } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX, TbCashRegister } from 'react-icons/tb';
import { FaMoneyBillTransfer } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';
import LookupInput from '../../../../../components/LookupInput';
import type { LookupColumn } from '../../../../../components/LookupModal';

import FormInput from '../../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { filterItems } from '../../../shared/utils/filterUtils';
import { cashierRegisterApi } from '../services/cashierRegisterApi';
import type { CashierRegisterFormData, CashierRegisterItem } from '../types';
import { BRANCH_LOOKUP_DATA } from '../mocks/lookupData';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const defaultFormData: CashierRegisterFormData = {
  branch_id: '',
  branch_name: '',
  register_id: '',
  register_name: '',
  details: '',
  is_active: true,
};

// Branch lookup columns for LookupModal
const branchLookupColumns: LookupColumn[] = [
  { key: 'branch_code', label: 'รหัสสาขา' },
  { key: 'branch_name', label: 'ชื่อสาขา' },
  { key: 'branch_location', label: 'ที่ตั้ง' },
];

// Get display text for branch
const getBranchDisplay = (branchId: string, branchName: string): string => {
  if (!branchId || !branchName) return '';
  return `${branchId} - ${branchName}`;
};

const CashierRegisterPage = () => {
  const [items, setItems] = useState<CashierRegisterItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CashierRegisterFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['register_id', 'register_name', 'branch_name'],
      }),
    [items, searchTerm]
  );

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await cashierRegisterApi.getCashierRegisters();
      setItems(data);
    } catch (err) {
      console.error('Error fetching cashier registers:', err);
      await Alert.error('ไม่สามารถโหลดข้อมูลได้', err instanceof Error ? err.message : 'ไม่สามารถดึงข้อมูลแคชเชียร์ได้');
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDefinition<CashierRegisterItem>[] = [
    {
      header: 'รหัสแคชเชียร์',
      key: 'register_id',
      width: '18%',
      render: (item) => (
        <span className="font-medium text-gray-900">{item.register_id}</span>
      ),
    },
    {
      header: 'ชื่อแคชเชียร์',
      key: 'register_name',
      width: '22%',
      render: (item) => (
        <span className="text-sm text-gray-700">{item.register_name}</span>
      ),
    },
    {
      header: 'สาขา',
      key: 'branch_name',
      width: '20%',
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">{item.branch_name}</div>
          <div className="text-xs text-gray-500">{item.branch_id}</div>
        </div>
      ),
    },
    {
      header: 'รายละเอียด',
      key: 'details',
      width: '15%',
      render: (item) => (
        <span className="text-sm text-gray-600 truncate block max-w-[200px]" title={item.details}>
          {item.details || '-'}
        </span>
      ),
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '150px',
      render: (item) => (
        <span className={item.is_active !== false ? 'text-green-600' : 'text-red-600'}>
          {item.is_active !== false ? 'เปิด' : 'ปิด'}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '15%',
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(item);
            }}
            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            title="แก้ไข"
          >
            <TbEdit className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(item.id);
            }}
            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            title="ลบ"
          >
            <TbTrash className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const validateForm = () => {
    if (!formData.branch_id.trim() || !formData.register_id.trim() || !formData.register_name.trim()) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกสาขา รหัสแคชเชียร์ และชื่อแคชเชียร์');
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      if (editingId !== null) {
        const updated = await cashierRegisterApi.updateCashierRegister(editingId, formData);
        setItems((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
      } else {
        const created = await cashierRegisterApi.createCashierRegister(formData);
        setItems((prev) => [...prev, created]);
      }

      await Alert.success(
        editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
        editingId !== null ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
      );

      resetForm();
    } catch (err) {
      console.error('Error saving cashier register:', err);
      await Alert.error('บันทึกไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลแคชเชียร์ได้');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: CashierRegisterItem) => {
    setEditingId(item.id);
    setFormData({
      branch_id: item.branch_id,
      branch_name: item.branch_name,
      register_id: item.register_id,
      register_name: item.register_name,
      details: item.details ?? '',
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?', 'ยืนยันการลบ');

    if (!result.isConfirmed) return;

    try {
      await cashierRegisterApi.deleteCashierRegister(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
    } catch (err) {
      console.error('Error deleting cashier register:', err);
      await Alert.error('ลบไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถลบข้อมูลแคชเชียร์ได้');
    }
  };

  const headerActions = (
    <>
      {!showForm && editingId === null && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
        >
          <TbPlus className="w-4 h-4" />
          เพิ่มข้อมูล
        </button>
      )}
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัสแคชเชียร์, ชื่อแคชเชียร์, สาขา..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="Setup Cashier Registers"
        subtitle="Setup เครื่องเก็บเงิน แคชเชียร์ - จัดการข้อมูลเครื่องเก็บเงินแคชเชียร์"
        icon={TbCashRegister}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title="Setup Cashier Registers"
          icon={TbCashRegister}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Branch with Lookup */}
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <LookupInput
                  label="สาขา"
                  placeholder="เลือกสาขา..."
                  value={formData.branch_id}
                  displayValue={getBranchDisplay(formData.branch_id, formData.branch_name)}
                  onChange={(value) => setFormData({ ...formData, branch_id: value })}
                  onSelect={(item) => {
                    const selected = item as unknown as typeof BRANCH_LOOKUP_DATA[0];
                    setFormData({
                      ...formData,
                      branch_id: String(selected.branch_id ?? ''),
                      branch_name: String(selected.branch_name ?? ''),
                    });
                  }}
                  lookupColumns={branchLookupColumns}
                  lookupData={BRANCH_LOOKUP_DATA as unknown as Record<string, unknown>[]}
                  lookupTitle="ค้นหาสาขา"
                  required
                />
              </div>
            </div>

            {/* Branch Name Display (Read-only) */}
            <FormInput
              label="ชื่อสาขา"
              value={formData.branch_name}
              onChange={() => {}}
              disabled
            />

            {/* Register ID */}
            <FormInput
              label="รหัสแคชเชียร์"
              placeholder="เช่น REG001, CW001"
              value={formData.register_id}
              onChange={(value) => setFormData({ ...formData, register_id: String(value) })}
              required
            />

            {/* Register Name */}
            <FormInput
              label="ชื่อแคชเชียร์"
              placeholder="เช่น แคชเชียร์ชั้น 1 - เคาน์เตอร์หลัก"
              value={formData.register_name}
              onChange={(value) => setFormData({ ...formData, register_name: String(value) })}
              required
            />

            {/* Details - Text Area */}
            <div className="md:col-span-2">
              <FormInput
                label="รายละเอียด"
                placeholder="รายละเอียดเกี่ยวกับแคชเชียร์..."
                type="textarea"
                rows={4}
                value={formData.details}
                onChange={(value) => setFormData({ ...formData, details: String(value) })}
              />
            </div>

            {/* Active Status */}
            <div className="flex items-center">
              <IsActive
                value={Boolean(formData.is_active ?? true)}
                onChange={(v) => setFormData({ ...formData, is_active: v })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'กำลังบันทึก...' : (editingId !== null ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูล')}
            </button>
            <button
              onClick={resetForm}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          </div>
        </FormSection>
      )}

      <DashboardMainTable
        title="รายการแคชเชียร์"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaMoneyBillTransfer}
        columns={columns}
        data={filteredItems}
        loading={loading}
        headerActions={headerActions}
      />
    </div>
  );
};

export default CashierRegisterPage;