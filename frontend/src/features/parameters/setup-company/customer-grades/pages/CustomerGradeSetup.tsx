import { useState, useMemo, useRef, useEffect } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX, TbStar } from 'react-icons/tb';
import { FaStar } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import { filterItems } from '../../../shared/utils/filterUtils';
import { MOCK_CUSTOMER_GRADES, INITIAL_CUSTOMER_GRADE_FORM } from '@/mocks';
import type { CustomerGrade, CustomerGradeFormData } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const CustomerGradeSetup = () => {
  const [items, setItems] = useState<CustomerGrade[]>(MOCK_CUSTOMER_GRADES as any);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CustomerGradeFormData>(INITIAL_CUSTOMER_GRADE_FORM as any);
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
        searchFields: ['grade', 'details', 'remarks'],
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

  const columns: ColumnDefinition<CustomerGrade>[] = [
    {
      header: 'เกรด',
      key: 'grade',
      width: '25%',
    },
    {
      header: 'รายละเอียด',
      key: 'details',
      width: '35%',
    },
    {
      header: 'ปล่อยสินเชื่อ',
      align: 'center',
      width: '15%',
      render: (item: CustomerGrade) => (
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${item.shouldGrantCredit ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
          {item.shouldGrantCredit ? 'ใช่' : 'ไม่'}
        </span>
      ),
    },
    {
      header: 'หมายเหตุ',
      key: 'remarks',
      width: '15%',
      render: (item: CustomerGrade) => item.remarks || '-',
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '10%',
      render: (item: CustomerGrade) => (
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
    if (!formData.grade || !formData.details) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด');
      return;
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...formData } : item))
      );
      setEditingId(null);
    } else {
      const newItem: CustomerGrade = { id: items.reduce((max, i) => Math.max(max, i.id), 0) + 1, ...formData };
      setItems((prev) => [...prev, newItem]);
    }

    await Alert.success(
      editingId ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      editingId ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
    );

    resetForm();
  };

  const handleEdit = (item: CustomerGrade) => {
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
    setFormData(INITIAL_CUSTOMER_GRADE_FORM as any);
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
          placeholder="ค้นหาเกรด, รายละเอียด..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="เกรดลูกค้า" subtitle="Setup Customer Grades - จัดการข้อมูลเกรดลูกค้า" icon={TbStar} />

      {/* Form Section */}
      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId ? 'แก้ไขเกรดลูกค้า' : 'เพิ่มเกรดลูกค้าใหม่'}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="เกรด"
              placeholder="ระบุเกรดลูกค้า"
              value={formData.grade}
              onChange={(value) => setFormData({ ...formData, grade: String(value) })}
              required
            />
            <div className="lg:col-span-2">
              <FormInput
                label="รายละเอียด"
                placeholder="ระบุรายละเอียดเกรด"
                value={formData.details}
                onChange={(value) => setFormData({ ...formData, details: String(value) })}
                required
              />
            </div>
            <div className="lg:col-span-3 space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">ควรปล่อยสินเชื่อ</label>
              <div className="flex items-center gap-8">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="shouldGrantCredit"
                    value="true"
                    checked={formData.shouldGrantCredit}
                    onChange={() => setFormData({ ...formData, shouldGrantCredit: true })}
                    className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                  />
                  <span className="text-sm text-gray-700">ใช่</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="shouldGrantCredit"
                    value="false"
                    checked={!formData.shouldGrantCredit}
                    onChange={() => setFormData({ ...formData, shouldGrantCredit: false })}
                    className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                  />
                  <span className="text-sm text-gray-700">ไม่</span>
                </label>
              </div>
            </div>
            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ"
                placeholder="ระบุหมายเหตุ (ถ้ามี)"
                value={formData.remarks}
                onChange={(value) => setFormData({ ...formData, remarks: String(value) })}
              />
            </div>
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
        title="รายการเกรดลูกค้า"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaStar}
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

export default CustomerGradeSetup;
