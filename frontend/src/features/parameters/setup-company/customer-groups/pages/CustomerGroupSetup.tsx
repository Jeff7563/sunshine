import { useState, useMemo, useRef, useEffect } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX, TbUsers } from 'react-icons/tb';
import { FaUsers } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import { filterItems } from '../../../shared/utils/filterUtils';
import { MOCK_CUSTOMER_GROUPS, INITIAL_CUSTOMER_GROUP_FORM } from '@/mocks';
import type { CustomerGroup, CustomerGroupFormData } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const CustomerGroupSetup = () => {
  const [items, setItems] = useState<CustomerGroup[]>(MOCK_CUSTOMER_GROUPS as any);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CustomerGroupFormData>(INITIAL_CUSTOMER_GROUP_FORM as any);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['groupCode', 'groupName'],
      }),
    [items, searchTerm]
  );

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Calculate paginated data
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  const columns: ColumnDefinition<CustomerGroup>[] = [
    {
      header: 'รหัสกลุ่ม',
      key: 'groupCode',
      width: '30%',
    },
    {
      header: 'ชื่อกลุ่ม',
      key: 'groupName',
      width: '45%',
    },
    {
      header: '% ส่วนลด',
      align: 'center',
      width: '15%',
      render: (item: CustomerGroup) => `${item.discount}%`,
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '10%',
      render: (item: CustomerGroup) => (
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
    if (!formData.groupCode || !formData.groupName) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด');
      return;
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...formData } : item))
      );
      setEditingId(null);
    } else {
      const newItem: CustomerGroup = { id: items.reduce((max, i) => Math.max(max, i.id), 0) + 1, ...formData };
      setItems((prev) => [...prev, newItem]);
    }

    await Alert.success(
      editingId ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      editingId ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
    );

    resetForm();
  };

  const handleEdit = (item: CustomerGroup) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?', 'ยืนยันการลบ');
    if (!result.isConfirmed) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
    await Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
  };

  const resetForm = () => {
    setFormData(INITIAL_CUSTOMER_GROUP_FORM as any);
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
          placeholder="ค้นหารหัสกลุ่ม, ชื่อกลุ่ม..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="กลุ่มลูกค้า" subtitle="Setup Customer Groups - จัดการข้อมูลกลุ่มลูกค้า" icon={TbUsers} />

      {/* Form Section */}
      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId ? 'แก้ไขกลุ่มลูกค้า' : 'เพิ่มกลุ่มลูกค้าใหม่'}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="ชื่อกลุ่ม"
              placeholder="ระบุชื่อกลุ่มลูกค้า"
              value={formData.groupName}
              onChange={(value) => setFormData({ ...formData, groupName: String(value) })}
              required
            />
            <FormInput
              label="% ส่วนลด"
              placeholder="ระบุเปอร์เซ็นต์"
              type="number"
              value={formData.discount}
              onChange={(value) => setFormData({ ...formData, discount: Number(value) })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
            >
              {editingId ? 'อัพเดตข้อมูล' : 'บันทึกข้อมูล'}
            </button>
            {editingId && (
              <button
                onClick={resetForm}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
              >
                <TbX className="w-4 h-4" />
                ยกเลิก
              </button>
            )}
          </div>
        </FormSection>
      )}

      <DashboardMainTable
        title="รายการกลุ่มลูกค้า"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaUsers}
        columns={columns}
        data={paginatedItems}
        loading={false}
        headerActions={headerActions}
        pagination={{
          currentPage,
          totalItems: filteredItems.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
          pageSizeOptions: PAGE_SIZE_OPTIONS,
        }}
      />
    </div>
  );
};

export default CustomerGroupSetup;
