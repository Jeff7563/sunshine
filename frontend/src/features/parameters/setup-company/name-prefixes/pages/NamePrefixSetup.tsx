import { useState, useMemo, useRef, useEffect } from 'react';
import { TbPlus, TbX, TbUser } from 'react-icons/tb';
import { FaUser, FaFloppyDisk, FaPlus } from 'react-icons/fa6';
import Swal from 'sweetalert2';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { MOCK_NAME_PREFIXES, INITIAL_NAME_PREFIX_FORM } from '@/mocks';
import type { NamePrefix, NamePrefixFormData } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import ActionButtons from '../../../shared/components/ActionButtons';

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const NamePrefixSetup = () => {
  const [items, setItems] = useState<NamePrefix[]>(MOCK_NAME_PREFIXES as any);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<NamePrefixFormData>(INITIAL_NAME_PREFIX_FORM as any);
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
        searchFields: ['prefixCode', 'prefixName'],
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

  const columns: ColumnDefinition<NamePrefix>[] = [
    {
      header: 'รหัสคำนำหน้า',
      key: 'prefixCode',
      width: '20%',
    },
    {
      header: 'คำนำหน้าชื่อ',
      key: 'prefixName',
      width: '50%',
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '15%',
      render: (item: NamePrefix) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const handleSubmit = async () => {
    if (!formData.prefixCode || !formData.prefixName) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด',
        confirmButtonColor: '#f97316',
      });
      return;
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...formData } : item))
      );
      setEditingId(null);
    } else {
      const newItem: NamePrefix = { id: items.reduce((max, i) => Math.max(max, i.id), 0) + 1, ...formData };
      setItems((prev) => [...prev, newItem]);
    }

    Swal.fire({
      icon: 'success',
      title: editingId ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      text: editingId ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
      confirmButtonColor: '#f97316',
    });

    resetForm();
  };

  const handleEdit = (item: NamePrefix) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
    }).then((result) => {
      if (result.isConfirmed) {
        setItems((prev) => prev.filter((item) => item.id !== id));
        Swal.fire({
          icon: 'success',
          title: 'ลบสำเร็จ',
          text: 'ข้อมูลถูกลบเรียบร้อยแล้ว',
          confirmButtonColor: '#f97316',
        });
      }
    });
  };

  const resetForm = () => {
    setFormData(INITIAL_NAME_PREFIX_FORM as any);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {!showForm && !editingId && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowForm(true)}
            className="px-5 py-2 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all active:scale-95"
          >
            <FaPlus size={12} />
            เพิ่มข้อมูล
          </button>
        </div>
      )}

      {/* Form Section */}
      {(showForm || editingId !== null) && (
      <FormSection
        id="form-section"
        title={editingId ? 'แก้ไขคำนำหน้าชื่อ' : 'เพิ่มคำนำหน้าชื่อใหม่'}
        className="transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          
          <FormInput
            label="คำนำหน้าชื่อ"
            placeholder="ระบุคำนำหน้าชื่อ"
            value={formData.prefixName}
            onChange={(value) => setFormData({ ...formData, prefixName: String(value) })}
            required
          />
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-orange-200/50"
          >
            {editingId ? (
              <>
                <FaFloppyDisk className="w-4 h-4" />
                อัพเดตข้อมูล
              </>
            ) : (
              <>
                <FaFloppyDisk className="w-4 h-4" />
                บันทึกข้อมูล
              </>
            )}
          </button>
          {editingId && (
            <button
              onClick={resetForm}
              className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all active:scale-95"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          )}
        </div>
      </FormSection>
      )}

      <DashboardMainTable
        title="รายการคำนำหน้าชื่อ"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaUser}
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

export default NamePrefixSetup;