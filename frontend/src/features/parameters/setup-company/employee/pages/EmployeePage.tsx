import { useEffect, useMemo, useState } from 'react';
import { TbEdit, TbX, TbUsers, TbTrash, TbPlus } from 'react-icons/tb';
import Swal from 'sweetalert2';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useEmployee } from '../hooks';
import { employeeApi } from '../services/employeeApi';
import type { EmployeeResult } from '../hooks';
import IsActive from '../../../shared/components/IsActive';

const ROLE_OPTIONS = [
  { value: 1, label: 'Admin' },
  { value: 2, label: 'Manager - เปลี่ยนสาขา' },
  { value: 3, label: 'Staff' },
];

interface EmployeeFormData {
  joinedDate: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  nickName: string;
  deptId: number | '';
  branchId: number | '';
  username: string;
  password: string;
  roleId: number | '';
  isActive: boolean;
  closedDate: string;
  remark: string;
}

const defaultFormData: EmployeeFormData = {
  joinedDate: '',
  employeeCode: '',
  firstName: '',
  lastName: '',
  nickName: '',
  deptId: '',
  branchId: '',
  username: '',
  password: '',
  roleId: '',
  isActive: true,
  closedDate: '',
  remark: '',
};

const inputClassName =
  'w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white';

const EmployeePage = () => {
  const { data, loading, error } = useEmployee();
  const [items, setItems] = useState<EmployeeResult[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<EmployeeFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['employeeCode', 'firstName', 'lastName', 'nickName', 'username'],
      }),
    [items, searchTerm]
  );

  useEffect(() => {
    if (data && data.length > 0) {
      setItems(data);
    }
  }, [data]);

  const validateForm = () => {
    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.employeeCode.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกรหัสพนักงาน ชื่อ และนามสกุล',
        confirmButtonColor: '#f97316',
      });
      return false;
    }
    if (!formData.username.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอก Username',
        confirmButtonColor: '#f97316',
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const payload: Omit<EmployeeResult, 'empId'> = {
      joinedDate: formData.joinedDate,
      employeeCode: formData.employeeCode,
      firstName: formData.firstName,
      lastName: formData.lastName,
      nickName: formData.nickName,
      deptId: Number(formData.deptId) || 0,
      branchId: Number(formData.branchId) || 0,
      username: formData.username,
      password: formData.password,
      roleId: Number(formData.roleId) || 0,
      isActive: formData.isActive,
      closedDate: formData.closedDate,
      remark: formData.remark,
    };

    if (editingId !== null) {
      const updated = await employeeApi.updateEmployee(editingId, payload);
      setItems((prev) => prev.map((item) => (item.empId === editingId ? updated : item)));
    } else {
      const created = await employeeApi.createEmployee(payload);
      setItems((prev) => [...prev, created]);
    }

    Swal.fire({
      icon: 'success',
      title: editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      text: editingId !== null ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
      confirmButtonColor: '#f97316',
    });

    resetForm();
  };

  const handleEdit = (item: EmployeeResult) => {
    setEditingId(item.empId);
    setFormData({
      joinedDate: item.joinedDate,
      employeeCode: item.employeeCode,
      firstName: item.firstName,
      lastName: item.lastName,
      nickName: item.nickName,
      deptId: item.deptId,
      branchId: item.branchId,
      username: item.username,
      password: '',
      roleId: item.roleId,
      isActive: item.isActive,
      closedDate: item.closedDate,
      remark: item.remark,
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
        await employeeApi.deleteEmployee(id);
        setItems((prev) => prev.filter((item) => item.empId !== id));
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
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const setField = <K extends keyof EmployeeFormData>(key: K, value: EmployeeFormData[K]) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="space-y-6">
      {!showForm && editingId === null && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            <TbPlus className="w-4 h-4" />
            เพิ่มพนักงาน
          </button>
        </div>
      )}

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? 'แก้ไขข้อมูลพนักงาน' : 'เพิ่มพนักงานใหม่'}
          icon={TbUsers}
        >
          <div className="space-y-6">
            

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
              <div className="space-y-6">
                <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4">
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-800">ข้อมูลพนักงาน</h4>
                    <p className="text-xs text-gray-500">ข้อมูลประจำตัวและหน่วยงานที่สังกัด</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-gray-700 leading-tight">
                        วันที่เพิ่มเข้าระบบ
                      </label>
                      <input
                        type="date"
                        value={formData.joinedDate}
                        onChange={(e) => setField('joinedDate', e.target.value)}
                        className={inputClassName}
                      />
                    </div>

                    <FormInput
                      label="รหัสพนักงาน"
                      placeholder="ระบุรหัสพนักงาน"
                      value={formData.employeeCode}
                      onChange={(v) => setField('employeeCode', String(v))}
                      required
                    />

                    <FormInput
                      label="ชื่อเล่น"
                      placeholder="ระบุชื่อเล่น"
                      value={formData.nickName}
                      onChange={(v) => setField('nickName', String(v))}
                    />

                    <FormInput
                      label="ชื่อ"
                      placeholder="ระบุชื่อ"
                      value={formData.firstName}
                      onChange={(v) => setField('firstName', String(v))}
                      required
                    />

                    <FormInput
                      label="นามสกุล"
                      placeholder="ระบุนามสกุล"
                      value={formData.lastName}
                      onChange={(v) => setField('lastName', String(v))}
                      required
                    />

                    <div className="hidden xl:block" />

                    <FormInput
                      label="รหัสแผนก"
                      placeholder="ระบุรหัสแผนก"
                      type="number"
                      value={formData.deptId}
                      onChange={(v) => setField('deptId', v === '' ? '' : Number(v))}
                    />

                    <FormInput
                      label="รหัสสาขา"
                      placeholder="ระบุรหัสสาขา"
                      type="number"
                      value={formData.branchId}
                      onChange={(v) => setField('branchId', v === '' ? '' : Number(v))}
                    />

                    <div className="space-y-1.5 md:col-span-2 xl:col-span-1">
                      <label className="block text-sm font-medium text-gray-700 leading-tight">
                        วันที่ปิดสถานะ
                      </label>
                      <input
                        type="date"
                        value={formData.closedDate}
                        onChange={(e) => setField('closedDate', e.target.value)}
                        className={inputClassName}
                      />
                    </div>

                    <div className="md:col-span-2 xl:col-span-3">
                      <FormInput
                        label="หมายเหตุ"
                        placeholder="ระบุหมายเหตุเพิ่มเติม"
                        value={formData.remark}
                        onChange={(v) => setField('remark', String(v))}
                        type="textarea"
                        rows={3}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-800">สิทธิ์เข้าใช้งาน</h4>
                    <p className="text-xs text-gray-500">ใช้สำหรับ login และกำหนดบทบาทของผู้ใช้งาน</p>
                  </div>
                  <div className="space-y-4">
                    <FormInput
                      label="Username"
                      placeholder="ระบุ Username"
                      value={formData.username}
                      onChange={(v) => setField('username', String(v))}
                      required
                    />

                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-gray-700 leading-tight">
                        Password {editingId === null && <span className="text-red-500 ml-0.5">*</span>}
                      </label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setField('password', e.target.value)}
                        placeholder={editingId !== null ? 'เว้นว่างเพื่อคงรหัสเดิม' : 'ระบุ Password'}
                        autoComplete="new-password"
                        className={inputClassName}
                      />
                      {editingId !== null && (
                        <p className="text-xs text-gray-400">เว้นว่างได้หากไม่ต้องการเปลี่ยนรหัสผ่าน</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-gray-700 leading-tight">
                        บทบาท (Role)
                      </label>
                      <select
                        value={formData.roleId}
                        onChange={(e) => setField('roleId', e.target.value === '' ? '' : Number(e.target.value))}
                        className={inputClassName}
                      >
                        <option value="">-- เลือกบทบาท --</option>
                        {ROLE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <IsActive value={formData.isActive} onChange={(v) => setFormData((prev) => ({ ...prev, isActive: v }))} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
            >
              {editingId !== null ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูล'}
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

      <FormSection
        title="รายการพนักงาน"
        icon={TbUsers}
        rightContent={
          <div className="w-80">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อ, นามสกุล, Username..."
            />
          </div>
        }
      >
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
            <span className="ml-3 text-sm text-gray-500">กำลังโหลดข้อมูล...</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">รหัส</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">ชื่อ-นามสกุล</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">ชื่อเล่น</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">แผนก</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">สาขา</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Username</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">วันที่เข้า</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">สถานะ</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-8 text-center text-gray-400">
                      {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item.empId} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-4 text-sm text-gray-500">{item.employeeCode}</td>
                      <td className="px-4 py-4 text-sm font-medium text-gray-700">
                        {item.firstName} {item.lastName}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600">{item.nickName || '-'}</td>
                      <td className="px-4 py-4 text-sm text-gray-600">{item.deptId || '-'}</td>
                      <td className="px-4 py-4 text-sm text-gray-600">{item.branchId || '-'}</td>
                      <td className="px-4 py-4 text-sm text-gray-600">{item.username}</td>
                      <td className="px-4 py-4 text-sm text-gray-500">{item.joinedDate || '-'}</td>
                      <td className="px-4 py-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            item.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                          }`}
                        >
                          {item.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                            title="แก้ไข"
                          >
                            <TbEdit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.empId)}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                            title="ลบ"
                          >
                            <TbTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </FormSection>
    </div>
  );
};

export default EmployeePage;
