import { useState, useEffect, useMemo, useRef } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX,  } from 'react-icons/tb';
import { FaWarehouse } from 'react-icons/fa6';
import { Alert } from '../../../../utils/sweetalert';

import FormInput from '../../shared/components/FormInput';
import FormSection from '../../shared/components/FormSection';
import SearchFilter from '../../shared/components/SearchFilter';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import { filterItems } from '../../shared/utils/filterUtils';
import { useSetupWarehouse } from '../hooks/useSetupWarehouse';
import { warehouseApi } from '../services/warehouseApi';
import type { WarehouseFormData } from '../types';
import type { BranchItem } from '../../setup-branch/types';
import IsActive from '../../shared/components/IsActive';
import DashboardMainTable from '../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../components/DashboardMainTable';
import { BsHouse } from 'react-icons/bs';

const emptyForm: WarehouseFormData = {
  warehouse_code: '', warehouse_name: '', branch_id: 0, location: '', is_active: true,
};

const WarehouseSetup = () => {
  const { items, loading, error, addItem, updateItem, deleteItem } = useSetupWarehouse();
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<WarehouseFormData>({ ...emptyForm });
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setBranchesLoading(true);
    warehouseApi.getBranches()
      .then(setBranches)
      .catch(() => {})
      .finally(() => setBranchesLoading(false));
  }, []);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['warehouse_code', 'warehouse_name'],
      }),
    [items, searchTerm]
  );

  const columns: ColumnDefinition<typeof items[0]>[] = [
    {
      header: 'รหัสคลัง',
      key: 'warehouse_code',
      width: '20%',
    },
    {
      header: 'ชื่อคลัง',
      key: 'warehouse_name',
      width: '25%',
    },
    {
      header: 'สาขา',
      key: 'branch_name',
      width: '25%',
      render: (item: typeof items[0]) => item.branch_name || '-',
    },
    {
      header: 'ที่ตั้ง',
      key: 'location',
      width: '15%',
      render: (item: typeof items[0]) => item.location || '-',
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '10%',
      render: (item: typeof items[0]) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {item.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '10%',
      render: (item: typeof items[0]) => (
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

  const handleSubmit = async () => {
    if (!formData.warehouse_code || !formData.warehouse_name) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด');
      return;
    }
    setSubmitting(true);
    try {
      const success = editingId
        ? await updateItem(editingId, formData)
        : await addItem(formData);
      if (success) {
        await Alert.success(
          editingId ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
          editingId ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
        );
        resetForm();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?', 'ยืนยันการลบ');
    if (!result.isConfirmed) return;
    const success = await deleteItem(id);
    if (success) {
      await Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
    }
  };

  const handleEdit = (item: typeof items[0]) => {
    setEditingId(item.id);
    setFormData({
      warehouse_code: item.warehouse_code, warehouse_name: item.warehouse_name,
      branch_id: item.branch_id, location: item.location, is_active: item.is_active,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetForm = () => {
    setFormData({ ...emptyForm });
    setEditingId(null);
    setShowForm(false);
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
          placeholder="ค้นหารหัสคลัง, ชื่อคลัง..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <SetupPageHeader title="คลังสินค้า" subtitle="Setup Warehouse - จัดการข้อมูลคลังสินค้า" icon={BsHouse} />

      {/* Form Section */}
      {(showForm || editingId !== null) && (
      <FormSection
        ref={formSectionRef}
        title={editingId ? 'แก้ไขข้อมูลคลังสินค้า' : 'เพิ่มคลังสินค้าใหม่'}
        className="transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="รหัสคลัง"
            placeholder="เช่น WH-001"
            value={formData.warehouse_code}
            onChange={(value) => setFormData({ ...formData, warehouse_code: String(value) })}
            required
          />
          <FormInput
            label="ชื่อคลัง"
            placeholder="ชื่อคลังสินค้า"
            value={formData.warehouse_name}
            onChange={(value) => setFormData({ ...formData, warehouse_name: String(value) })}
            required
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700 leading-tight">
              สาขา <span className="text-red-500 ml-0.5">*</span>
            </label>
            <select
              value={formData.branch_id}
              onChange={(e) => setFormData({ ...formData, branch_id: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white cursor-pointer"
            >
              <option value={0}>-- เลือกสาขา --</option>
              {branchesLoading ? (
                <option disabled>กำลังโหลด...</option>
              ) : (
                branches.filter(b => b.is_active).map((b) => (
                  <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>
                ))
              )}
            </select>
          </div>
          <FormInput
            label="ตำแหน่ง/ที่ตั้ง"
            placeholder="ที่ตั้งคลัง"
            value={formData.location}
            onChange={(value) => setFormData({ ...formData, location: String(value) })}
          />

          <div className='mt-4'>
            <IsActive value={formData.is_active} onChange={(v) => setFormData({ ...formData, is_active: v })} />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              'กำลังบันทึก...'
            ) : editingId ? (
              <>
                <TbEdit className="w-4 h-4" />
                บันทึกการแก้ไข
              </>
            ) : (
              <>
                บันทึกข้อมูล
              </>
            )}
          </button>
          <button
            onClick={resetForm}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
          >
            <TbX className="w-4 h-4" />
            ยกเลิก
          </button>
        </div>
      </FormSection>
      )}

      <DashboardMainTable
        title="รายการคลังสินค้า"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaWarehouse}
        columns={columns}
        data={filteredItems}
        loading={loading}
        headerActions={headerActions}
      />
    </div>
  );
};

export default WarehouseSetup;
