import { useEffect, useMemo, useState, useRef } from 'react';
import { TbEdit, TbX, TbTrash, TbPlus, TbBuildingBank } from 'react-icons/tb';
import { FaBuildingColumns } from 'react-icons/fa6';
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
import { bankApi } from '../services/bankApi';
import type { BankFormData, BankItem } from '../types';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const defaultFormData: BankFormData = {
  bank_code: '',
  bank_name: '',
  bank_description: '',
  is_active: true,
};

// Bank lookup columns for LookupModal
const bankLookupColumns: LookupColumn[] = [
  { key: 'bank_code', label: 'รหัสธนาคาร' },
  { key: 'bank_name', label: 'ชื่อธนาคาร' },
];

// Get display text for bank code
const getBankDisplay = (code: string, banks: BankItem[]): string => {
  if (!code) return '';
  const selected = banks.find((item) => item.bank_code === code);
  if (!selected) return code;
  return `${selected.bank_code} - ${selected.bank_name}`;
};

const BankPage = () => {
  const [items, setItems] = useState<BankItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<BankFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['bank_code', 'bank_name'],
      }),
    [items, searchTerm]
  );

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await bankApi.getAll();
      // Map API response to include id field for DashboardMainTable compatibility
      const mappedData = data.map((item: any) => ({
        ...item,
        id: item.bank_id,
      }));
      setItems(mappedData);
    } catch (err) {
      console.error('Error fetching banks:', err);
      await Alert.error('ไม่สามารถโหลดข้อมูลได้', err instanceof Error ? err.message : 'ไม่สามารถดึงข้อมูลธนาคารได้');
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDefinition<BankItem>[] = [
    {
      header: 'รหัสธนาคาร',
      key: 'bank_code',
      width: '15%',
    },
    {
      header: 'ชื่อธนาคาร',
      key: 'bank_name',
      width: '25%',
    },
    {
      header: 'รายละเอียดเพิ่มเติม',
      key: 'bank_description',
      width: '25%',
      render: (item) => item.bank_description || '-',
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '15%',
      render: (item) => (
        <div className="flex justify-center">
          <IsActive
            value={Boolean(item.is_active ?? true)}
            onChange={(v) => handleToggleActive(item.id, v)}
          />
        </div>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '20%',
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
    if (!formData.bank_code.trim() || !formData.bank_name.trim()) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกรหัสธนาคารและชื่อธนาคาร');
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
        const updated = await bankApi.update(editingId, formData);
        setItems((prev) => prev.map((item) => (item.id === editingId ? { ...updated, id: updated.bank_id } : item)));
      } else {
        const created = await bankApi.create(formData);
        setItems((prev) => [...prev, { ...created, id: created.bank_id }]);
      }

      await Alert.success(
        editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
        editingId !== null ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
      );

      resetForm();
    } catch (err) {
      console.error('Error saving bank:', err);
      await Alert.error('บันทึกไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลธนาคารได้');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: BankItem) => {
    setEditingId(item.id);
    setFormData({
      bank_code: item.bank_code,
      bank_name: item.bank_name,
      bank_description: item.bank_description ?? '',
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleActive = async (id: number, value: boolean) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const payload: BankFormData = {
      bank_code: item.bank_code,
      bank_name: item.bank_name,
      bank_description: item.bank_description ?? '',
      is_active: value,
    };

    try {
      const updated = await bankApi.update(item.bank_id, payload);
      setItems((prev) => prev.map((it) => (it.id === id ? { ...updated, id: updated.bank_id } : it)));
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
      await bankApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
    } catch (err) {
      console.error('Error deleting bank:', err);
      await Alert.error('ลบไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถลบข้อมูลธนาคารได้');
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
          placeholder="ค้นหารหัสธนาคาร, ชื่อธนาคาร..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="รหัสธนาคาร" subtitle="Setup Bank Codes - จัดการข้อมูลรหัสและชื่อธนาคาร" icon={TbBuildingBank} />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId !== null ? 'แก้ไขรหัสธนาคาร' : 'เพิ่มรหัสธนาคารใหม่'}
          icon={TbBuildingBank}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Bank Code with Lookup */}
            <LookupInput
              label="รหัสธนาคาร"
              placeholder="เช่น KBANK, SCB, BBL"
              value={formData.bank_code}
              displayValue={getBankDisplay(formData.bank_code, items)}
              onChange={(value) => setFormData({ ...formData, bank_code: value })}
              onSelect={(item) => {
                setFormData({
                  ...formData,
                  bank_code: String((item as unknown as BankItem).bank_code ?? ''),
                  bank_name: String((item as unknown as BankItem).bank_name ?? ''),
                });
              }}
              lookupColumns={bankLookupColumns}
              lookupData={items as unknown as Record<string, unknown>[]}
              lookupTitle="ค้นหารหัสธนาคาร"
              required
            />

            {/* Bank Name */}
            <FormInput
              label="ชื่อธนาคาร"
              placeholder="เช่น ธนาคารกสิกรไทย, ธนาคารไทยพาณิชย์"
              value={formData.bank_name}
              onChange={(value) => setFormData({ ...formData, bank_name: String(value) })}
              required
            />

            {/* Description - Text Area */}
            <div className="md:col-span-2">
              <FormInput
                label="รายละเอียดเพิ่มเติม"
                placeholder="รายละเอียดเกี่ยวกับธนาคาร..."
                type="textarea"
                rows={4}
                value={formData.bank_description}
                onChange={(value) => setFormData({ ...formData, bank_description: String(value) })}
              />
            </div>

            {/* Active Status */}
            <div className="flex items-center">
              <IsActive value={Boolean(formData.is_active ?? true)} onChange={(v) => setFormData({ ...formData, is_active: v })} />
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
        title="รายการธนาคาร"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaBuildingColumns}
        columns={columns}
        data={filteredItems}
        loading={loading}
        headerActions={headerActions}
      />
    </div>
  );
};

export default BankPage;
