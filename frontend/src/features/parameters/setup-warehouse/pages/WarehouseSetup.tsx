import { useEffect, useState, useRef } from 'react';
import { TbEdit, TbX, TbTrash, TbPlus, TbFolder } from 'react-icons/tb';
import { FaWarehouse } from 'react-icons/fa6';
import { Alert } from '../../../../utils/sweetalert';
import LookupInput from '../../../../components/LookupInput';
import type { LookupColumn } from '../../../../components/LookupModal';

import FormInput from '../../../../features/parameters/shared/components/FormInput';
import IsActive from '../../../../features/parameters/shared/components/IsActive';
import SetupPageHeader from '../../../../features/parameters/shared/components/SetupPageHeader';
import FormSection from '../../../../features/parameters/shared/components/FormSection';
import SearchFilter from '../../../../features/parameters/shared/components/SearchFilter';
import DashboardMainTable from '../../../../components/DashboardMainTable';
import { warehouseApi } from '../services/warehouseApi';
import type { WarehouseFormData, WarehouseItem, WarehouseType } from '../types';
import type { BranchItem } from '../../setup-branch/types';
import type { ColumnDefinition } from '../../../../components/DashboardMainTable';
import { filterItems } from '../../shared/utils/filterUtils';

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

const WarehouseSetup = () => {
  const [items, setItems] = useState<WarehouseItem[]>([]);
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<WarehouseFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState('');;
  const [isSaving, setIsSaving] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchItems();
    fetchBranches();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await warehouseApi.getAll();
      const mappedData = data.map((item: any) => ({
        ...item,
        id: item.warehouse_id,
      }));
      setItems(mappedData);
    } catch (err) {
      console.error('Error fetching warehouses:', err);
      await Alert.error('ไม่สามารถโหลดข้อมูลได้', err instanceof Error ? err.message : 'ไม่สามารถดึงข้อมูลคลังสินค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const fetchBranches = async () => {
    try {
      const data = await warehouseApi.getBranches();
      setBranches(data);
    } catch (err) {
      console.error('Error fetching branches:', err);
    }
  };

  const columns: ColumnDefinition<WarehouseItem>[] = [
    {
      header: 'รหัสคลัง',
      key: 'warehouse_code',
      width: '15%',
    },
    {
      header: 'ชื่อคลัง',
      key: 'warehouse_name',
      width: '20%',
    },
    {
      header: 'สาขา',
      key: 'branch_name',
      width: '20%',
      render: (item: WarehouseItem) => item.branch_name || '-',
    },
    {
      header: 'ประเภทคลัง',
      key: 'warehouse_type',
      width: '15%',
      render: (item: WarehouseItem) => WAREHOUSE_TYPE_LABELS[item.warehouse_type ?? 'available_for_sale'],
    },
    {
      header: 'หมายเหตุ',
      key: 'remarks',
      width: '15%',
      render: (item: WarehouseItem) => item.remarks || '-',
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '10%',
      render: (item: WarehouseItem) => (
        <div className="flex justify-center">
          <IsActive
            value={Boolean(item.is_active ?? true)}
            onChange={(v: boolean) => handleToggleActive(item.id, v)}
          />
        </div>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '10%',
      render: (item: WarehouseItem) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              handleEdit(item);
            }}
            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            title="แก้ไข"
          >
            <TbEdit className="w-4 h-4" />
          </button>
          <button
            onClick={(e: React.MouseEvent) => {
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
    if (!formData.warehouse_code.trim()) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกรหัสคลังสินค้า');
      return false;
    }
    if (!formData.warehouse_name.trim()) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกชื่อคลังสินค้า');
      return false;
    }
    if (!formData.branch_id || formData.branch_id === 0) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกสาขา');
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
        const updated = await warehouseApi.update(editingId, formData);
        setItems((prev) => prev.map((item) => (item.id === editingId ? { ...updated, id: updated.warehouse_id } : item)));
      } else {
        const created = await warehouseApi.create(formData);
        setItems((prev) => [...prev, { ...created, id: created.warehouse_id }]);
      }

      await Alert.success(
        editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
        editingId !== null ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
      );

      resetForm();
    } catch (err) {
      console.error('Error saving warehouse:', err);
      await Alert.error('บันทึกไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลคลังสินค้าได้');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: WarehouseItem) => {
    setEditingId(item.id);
    setFormData({
      warehouse_code: item.warehouse_code,
      warehouse_name: item.warehouse_name,
      branch_id: item.branch_id,
      branch_name: item.branch_name ?? '',
      warehouse_type: item.warehouse_type ?? 'available_for_sale',
      remarks: item.remarks ?? '',
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleActive = async (id: number, value: boolean) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const payload: WarehouseFormData = {
      warehouse_code: item.warehouse_code,
      warehouse_name: item.warehouse_name,
      branch_id: item.branch_id,
      branch_name: item.branch_name ?? '',
      warehouse_type: item.warehouse_type ?? 'available_for_sale',
      remarks: item.remarks ?? '',
      is_active: value,
    };

    try {
      const updated = await warehouseApi.update(item.warehouse_id || id, payload);
      setItems((prev) => prev.map((it) => (it.id === id ? { ...updated, id: updated.warehouse_id } : it)));
      await Alert.success('อัพเดตสถานะ', 'สถานะถูกอัพเดตเรียบร้อยแล้ว');
    } catch (err) {
      console.error('Error toggling active:', err);
      await Alert.error('อัพเดตสถานะไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถอัพเดตสถานะได้');
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?', 'ยืนยันการลบ');

    if (!result.isConfirmed) return;

    try {
      await warehouseApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
    } catch (err) {
      console.error('Error deleting warehouse:', err);
      await Alert.error('ลบไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถลบข้อมูลคลังสินค้าได้');
    }
  };

  const handleBranchSelect = (item: Record<string, unknown>) => {
    const branch = item as unknown as BranchItem;
    setFormData({
      ...formData,
      branch_id: branch.branch_id,
      branch_name: branch.branch_name,
    });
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
          onChange={(value: string) => setSearchTerm(value)}
          placeholder="ค้นหารหัสคลัง, ชื่อคลัง..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="Setup คลังสินค้า" subtitle="Warehouse Setup - จัดการข้อมูลคลังสินค้า" icon={TbFolder} />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId !== null ? 'แก้ไขคลังสินค้า' : 'เพิ่มคลังสินค้าใหม่'}
          icon={FaWarehouse}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Branch Code with Lookup */}
            <LookupInput
              label="รหัสสาขา"
              placeholder="เช่น B001, BKK01"
              value={String(formData.branch_id || '')}
              displayValue={getBranchDisplay(String(formData.branch_id || ''), branches)}
              onChange={(value: string) => {
                const branch = branches.find(b => String(b.branch_id) === value);
                setFormData({
                  ...formData,
                  branch_id: branch?.branch_id || 0,
                  branch_name: branch?.branch_name || '',
                });
              }}
              onSelect={handleBranchSelect}
              lookupColumns={branchLookupColumns}
              lookupData={branches.filter(b => b.is_active) as unknown as Record<string, unknown>[]}
              lookupTitle="ค้นหารหัสสาขา"
              required
            />

            {/* Branch Name - Read Only */}
            <FormInput
              label="ชื่อสาขา"
              value={formData.branch_name || ''}
              onChange={() => {}}
              readOnly
            />

            {/* Warehouse ID */}
            <FormInput
              label="Warehouse ID"
              placeholder="เช่น WH-001"
              value={formData.warehouse_code}
              onChange={(value: string | number) => setFormData({ ...formData, warehouse_code: String(value) })}
              required
            />

            {/* Warehouse Name */}
            <FormInput
              label="Warehouse Name"
              placeholder="ชื่อคลังสินค้า"
              value={formData.warehouse_name}
              onChange={(value: string | number) => setFormData({ ...formData, warehouse_name: String(value) })}
              required
            />

            {/* Remarks - Full Width */}
            <div className="lg:col-span-3">
              <FormInput
                label="Remarks"
                placeholder="หมายเหตุเพิ่มเติม..."
                type="textarea"
                rows={3}
                value={formData.remarks || ''}
                onChange={(value: string | number) => setFormData({ ...formData, remarks: String(value) })}
              />
            </div>

            {/* Warehouse Type - Group Box */}
            <div className="lg:col-span-3">
              <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  ประเภทคลังสินค้า
                </label>
                <div className="space-y-3">
                  {(['available_for_sale', 'storage_only'] as WarehouseType[]).map((type) => (
                    <div key={type} className="flex items-start gap-3">
                      <input
                        type="radio"
                        id={`warehouse-type-${type}`}
                        name="warehouse_type"
                        value={type}
                        checked={formData.warehouse_type === type}
                        onChange={(e) => setFormData({ ...formData, warehouse_type: e.target.value as WarehouseType })}
                        className="mt-0.5 w-4 h-4 text-orangeUKH focus:ring-orangeUKH border-gray-300"
                      />
                      <div className="flex-1">
                        <label htmlFor={`warehouse-type-${type}`} className="block text-sm font-medium text-gray-700 cursor-pointer">
                          {WAREHOUSE_TYPE_LABELS[type]}
                        </label>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {WAREHOUSE_TYPE_DESCRIPTIONS[type]}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Status */}
            <div className="lg:col-span-3 flex items-center">
              <IsActive value={Boolean(formData.is_active ?? true)} onChange={(v: boolean) => setFormData({ ...formData, is_active: v })} />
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
        title="รายการคลังสินค้า"
        subtitle={`${filterItems({
          items: items,
          searchTerm: searchTerm,
          searchFields: ['warehouse_code', 'warehouse_name'],
        }).length} รายการ`}
        icon={FaWarehouse}
        columns={columns}
        data={filterItems({
          items: items,
          searchTerm: searchTerm,
          searchFields: ['warehouse_code', 'warehouse_name'],
        })}
        loading={loading}
        headerActions={headerActions}
      />
    </div>
  );
};

export default WarehouseSetup;
