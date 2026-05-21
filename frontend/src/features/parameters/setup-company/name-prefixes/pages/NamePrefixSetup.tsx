import { useState, useMemo, useRef, useEffect } from 'react';
import { TbPlus, TbX, TbUser } from 'react-icons/tb';
import { FaUser } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { NamePrefix, NamePrefixFormData } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import ActionButtons from '../../../shared/components/ActionButtons';
import { useCtmPrefix } from '@/regionAPI';

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const INITIAL_NAME_PREFIX_FORM: NamePrefixFormData = {
  prefixCode: '',
  prefixName: '',
};

const NamePrefixSetup = () => {
  const {
    data,
    loading,
    createPrefix,
    updatePrefix,
    deletePrefix,
  } = useCtmPrefix();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<NamePrefixFormData>(INITIAL_NAME_PREFIX_FORM);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  // Map backend record to local interface
  const items = useMemo(() => {
    return data.map((item) => ({
      id: item.id,
      prefixCode: item.code,
      prefixName: item.name,
    }));
  }, [data]);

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
      header: 'รหัสคำนำหน้าชื่อ',
      key: 'prefixCode',
      width: '20%',
    },
    {
      header: 'คำนำหน้าชื่อ (ภาษาไทย)',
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
      await Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกข้อมูลรหัสและชื่อคำนำหน้าชื่อให้ครบถ้วน');
      return;
    }

    try {
      const payload = {
        code: formData.prefixCode,
        name: formData.prefixName,
        is_active: true,
      };

      if (editingId) {
        await updatePrefix(editingId, payload);
        await Alert.success('บันทึกสำเร็จ', 'แก้ไขข้อมูลคำนำหน้าชื่อเรียบร้อยแล้ว');
      } else {
        await createPrefix(payload);
        await Alert.success('บันทึกสำเร็จ', 'เพิ่มข้อมูลคำนำหน้าชื่อเรียบร้อยแล้ว');
      }
      resetForm();
    } catch (err) {
      console.error(err);
      await Alert.error('ข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้');
    }
  };

  const handleEdit = (item: NamePrefix) => {
    setEditingId(item.id);
    setFormData({
      prefixCode: item.prefixCode,
      prefixName: item.prefixName,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณต้องการลบคำนำหน้าชื่อนี้หรือไม่?', 'การดำเนินการนี้ไม่สามารถย้อนกลับได้');
    if (!result.isConfirmed) return;
    try {
      await deletePrefix(id);
      await Alert.success('ลบสำเร็จ', 'ลบข้อมูลคำนำหน้าชื่อเรียบร้อยแล้ว');
    } catch (err) {
      console.error(err);
      await Alert.error('ข้อผิดพลาด', 'ไม่สามารถลบข้อมูลได้');
    }
  };

  const resetForm = () => {
    setFormData(INITIAL_NAME_PREFIX_FORM);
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
          เพิ่มคำนำหน้าชื่อ
        </button>
      )}
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัส, คำนำหน้าชื่อ..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="คำนำหน้าชื่อ" subtitle="Setup Name Prefixes - จัดการข้อมูลคำนำหน้าชื่อพนักงานและคู่ค้า" icon={TbUser} />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId ? 'แก้ไขข้อมูลคำนำหน้าชื่อ' : 'เพิ่มข้อมูลคำนำหน้าชื่อ'}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="รหัสคำนำหน้าชื่อ"
              placeholder="เช่น Mr, Ms, Miss, Dr, นาย, นางสาว"
              value={formData.prefixCode}
              onChange={(value) => setFormData({ ...formData, prefixCode: String(value) })}
              required
            />
            <FormInput
              label="คำนำหน้าชื่อ (ภาษาไทย)"
              placeholder="เช่น นาย, นาง, นางสาว"
              value={formData.prefixName}
              onChange={(value) => setFormData({ ...formData, prefixName: String(value) })}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
            >
              {editingId ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูล'}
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
        title="รายการคำนำหน้าชื่อ"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaUser}
        columns={columns}
        data={paginatedItems}
        loading={loading}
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
