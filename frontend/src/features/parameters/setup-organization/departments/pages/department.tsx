import { useEffect, useMemo, useState } from 'react';
import { TbEdit, TbX, TbBuildingSkyscraper, TbTrash } from 'react-icons/tb';
import { FaPlus, FaListUl } from 'react-icons/fa6';
import Swal from 'sweetalert2';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useDepartment } from '../hooks';
import { departmentApi } from '../services/departmentApi';
import type { DepartmentResult } from '../hooks';
import IsActive from '../../../shared/components/IsActive';
import type { DepartmentFormData } from '../types';
import { DEPT_INITIAL_FORM, ORG_TYPE_OPTIONS } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const DepartmentPage = () => {
  const { data, loading, error } = useDepartment();
  const [items, setItems] = useState<DepartmentResult[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<DepartmentFormData>(DEPT_INITIAL_FORM);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['dept_name', 'org_type', 'remark'],
      }),
    [items, searchTerm]
  );

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  useEffect(() => {
    if (data) {
      setItems(data);
    }
  }, [data]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const columns: ColumnDefinition<DepartmentResult>[] = [
    {
      header: 'รหัสแผนก',
      key: 'dept_id',
      width: '10%',
    },
    {
      header: 'ชื่อแผนก',
      key: 'dept_name',
      width: '35%',
    },
    {
      header: 'ประเภทองค์กร',
      key: 'org_type',
      width: '20%',
    },
    {
      header: 'หมายเหตุ',
      key: 'remark',
      width: '20%',
      render: (item: DepartmentResult) => item.remark || '-',
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '10%',
      render: (item: DepartmentResult) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            item.is_active
              ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
              : 'bg-gray-100 text-gray-500 border border-gray-200'
          }`}
        >
          {item.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '10%',
      render: (item: DepartmentResult) => (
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
              handleDelete(item.dept_id);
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
    if (!formData.dept_name.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกชื่อแผนก',
        confirmButtonColor: '#f97316',
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingId !== null) {
        const updated = await departmentApi.update(editingId, formData);
        setItems((prev) => prev.map((item) => (item.dept_id === editingId ? updated : item)));
      } else {
        const created = await departmentApi.create(formData);
        setItems((prev) => [...prev, created]);
      }

      Swal.fire({
        icon: 'success',
        title: editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
        text: editingId !== null ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
        confirmButtonColor: '#f97316',
      });
      resetForm();
    } catch {
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง',
        confirmButtonColor: '#f97316',
      });
    }
  };

  const handleEdit = (item: DepartmentResult) => {
    setEditingId(item.dept_id);
    setFormData({
      dept_name: item.dept_name,
      org_type: item.org_type,
      remark: item.remark,
      is_active: item.is_active,
    });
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
    }).then(async (result) => {
      if (result.isConfirmed) {
        await departmentApi.delete(id);
        setItems((prev) => prev.filter((item) => item.dept_id !== id));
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
    setFormData(DEPT_INITIAL_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {!showForm && editingId === null && (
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

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? 'แก้ไขข้อมูลแผนก' : 'เพิ่มข้อมูลแผนกใหม่'}
          icon={TbBuildingSkyscraper}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="ชื่อแผนก"
              placeholder="ระบุชื่อแผนก"
              value={formData.dept_name}
              onChange={(value) => setFormData({ ...formData, dept_name: String(value) })}
              required
            />

            {/* org_type select */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700 leading-tight">
                ประเภทองค์กร
              </label>
              <select
                value={formData.org_type}
                onChange={(e) => setFormData({ ...formData, org_type: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                {ORG_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุหมายเหตุ (ถ้ามี)"
              value={formData.remark}
              onChange={(value) => setFormData({ ...formData, remark: String(value) })}
            />

            {/* is_active toggle */}
            <div>
              <IsActive value={formData.is_active} onChange={(v) => setFormData({ ...formData, is_active: v })} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-orange-200/50"
            >
              {editingId !== null ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูล'}
            </button>
            <button
              onClick={resetForm}
              className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all active:scale-95"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          </div>
        </FormSection>
      )}

      <DashboardMainTable
        title="รายการแผนก"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaBuilding}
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

export default DepartmentPage;
