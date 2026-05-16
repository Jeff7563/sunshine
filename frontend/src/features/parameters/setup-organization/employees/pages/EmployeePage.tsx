import { useEffect, useMemo, useState } from 'react';
import { TbEdit, TbX, TbUsers, TbTrash, TbPlus } from 'react-icons/tb';
import { FaPlus, FaFloppyDisk, FaListUl } from 'react-icons/fa6';
import Swal from 'sweetalert2';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useEmployee } from '../hooks';
import { employeeApi } from '../services/employeeApi';
import type { EmployeeFormData, EmployeeResult } from '../types';
import IsActive from '../../../shared/components/IsActive';
import { formatDateDMY } from '../../../../../utils/format';

const ROLE_OPTIONS = [
  { value: 1, label: 'Admin' },
  { value: 2, label: 'Manager - เปลี่ยนสาขา' },
  { value: 3, label: 'Staff' },
];

const defaultFormData: EmployeeFormData = {
  joined_date: '',
  employee_code: '',
  first_name: '',
  last_name: '',
  nick_name: '',
  dept_id: '',
  branch_id: '',
  username: '',
  password: '',
  role_id: '',
  is_active: true,
  closed_date: '',
  remark: '',
};

const inputClassName =
  'w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all text-sm bg-white';

const EmployeePage = () => {
  const { data, loading, error } = useEmployee();
  const [items, setItems] = useState<EmployeeResult[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<EmployeeFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['employee_code', 'first_name', 'last_name', 'nick_name', 'username'],
      }),
    [items, searchTerm]
  );

  useEffect(() => {
    if (data && data.length > 0) {
      setItems(data);
    }
  }, [data]);

  const validateForm = () => {
    if (!formData.first_name.trim() || !formData.last_name.trim() || !formData.employee_code.trim()) {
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

    if (editingId !== null) {
      const updated = await employeeApi.update(editingId, formData);
      setItems((prev) => prev.map((item) => (item.employee_code === editingId ? updated : item)));
    } else {
      const created = await employeeApi.create(formData);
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
    setEditingId(item.employee_code);
    setFormData({
      joined_date: item.joined_date,
      employee_code: item.employee_code,
      first_name: item.first_name,
      last_name: item.last_name,
      nick_name: item.nick_name,
      dept_id: item.dept_id,
      branch_id: item.branch_id,
      username: item.username,
      password: '',
      role_id: item.role_id,
      is_active: item.is_active,
      closed_date: item.closed_date,
      remark: item.remark,
    });
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (employeeCode: string) => {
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
        await employeeApi.delete(employeeCode);
        setItems((prev) => prev.filter((item) => item.employee_code !== employeeCode));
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
            className="px-5 py-2 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all active:scale-95"
          >
            <FaPlus size={12} />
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
                        value={formData.joined_date}
                        onChange={(e) => setField('joined_date', e.target.value)}
                        className={inputClassName}
                      />
                      <p className="text-xs text-gray-500">แสดงผล: {formatDateDMY(formData.joined_date)}</p>
                    </div>

                    <FormInput
                      label="รหัสพนักงาน"
                      placeholder="ระบุรหัสพนักงาน"
                      value={formData.employee_code}
                      onChange={(v) => setField('employee_code', String(v))}
                      required
                    />

                    <FormInput
                      label="ชื่อเล่น"
                      placeholder="ระบุชื่อเล่น"
                      value={formData.nick_name}
                      onChange={(v) => setField('nick_name', String(v))}
                    />

                    <FormInput
                      label="ชื่อ"
                      placeholder="ระบุชื่อ"
                      value={formData.first_name}
                      onChange={(v) => setField('first_name', String(v))}
                      required
                    />

                    <FormInput
                      label="นามสกุล"
                      placeholder="ระบุนามสกุล"
                      value={formData.last_name}
                      onChange={(v) => setField('last_name', String(v))}
                      required
                    />

                    <div className="hidden xl:block" />

                    <FormInput
                      label="รหัสแผนก"
                      placeholder="ระบุรหัสแผนก"
                      type="number"
                      value={formData.dept_id}
                      onChange={(v) => setField('dept_id', v === '' ? '' : Number(v))}
                    />

                    <FormInput
                      label="รหัสสาขา"
                      placeholder="ระบุรหัสสาขา"
                      type="number"
                      value={formData.branch_id}
                      onChange={(v) => setField('branch_id', v === '' ? '' : Number(v))}
                    />

                    <div className="space-y-1.5 md:col-span-2 xl:col-span-1">
                      <label className="block text-sm font-medium text-gray-700 leading-tight">
                        วันที่ปิดสถานะ
                      </label>
                      <input
                        type="date"
                        value={formData.closed_date}
                        onChange={(e) => setField('closed_date', e.target.value)}
                        className={inputClassName}
                      />
                      <p className="text-xs text-gray-500">แสดงผล: {formatDateDMY(formData.closed_date)}</p>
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
                        value={formData.role_id}
                        onChange={(e) => setField('role_id', e.target.value === '' ? '' : Number(e.target.value))}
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
                  <IsActive value={formData.is_active} onChange={(v) => setFormData((prev) => ({ ...prev, is_active: v }))} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-orange-200/50"
            >
              <FaFloppyDisk className="w-4 h-4" />
              {editingId !== null ? 'อัพเดตข้อมูล' : 'บันทึกข้อมูล'}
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

      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-950 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <FaListUl className="text-orange-400 w-3.5 h-3.5" />
              รายการพนักงาน
            </h3>
          </div>
          <span className="text-white text-xs font-bold">{filteredItems.length} รายการ</span>
        </div>
        <div className="px-6 py-3 bg-orange-50/20 border-b border-orange-100 flex items-center justify-end">
          <div className="w-72">
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหารหัส, ชื่อ, นามสกุล, Username..." />
          </div>
        </div>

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
              <thead className="bg-gray-50 text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-100">
                <tr>
                  <th className="px-4 py-4 text-left">รหัส</th>
                  <th className="px-4 py-4 text-left">ชื่อ-นามสกุล</th>
                  <th className="px-4 py-4 text-left">ชื่อเล่น</th>
                  <th className="px-4 py-4 text-left">แผนก</th>
                  <th className="px-4 py-4 text-left">สาขา</th>
                  <th className="px-4 py-4 text-left">Username</th>
                  <th className="px-4 py-4 text-left">วันที่เข้า</th>
                  <th className="px-4 py-4 text-center">สถานะ</th>
                  <th className="px-4 py-4 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-gray-400 font-medium">
                      {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item.employee_code} className="hover:bg-orange-50/40 transition-all">
                      <td className="px-4 py-4 text-sm text-gray-500">{item.employee_code}</td>
                      <td className="px-4 py-4 text-sm font-medium text-gray-700">
                        {item.first_name} {item.last_name}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600">{item.nick_name || '-'}</td>
                      <td className="px-4 py-4 text-sm text-gray-600">{item.dept_id || '-'}</td>
                      <td className="px-4 py-4 text-sm text-gray-600">{item.branch_id || '-'}</td>
                      <td className="px-4 py-4 text-sm text-gray-600">{item.username}</td>
                      <td className="px-4 py-4 text-sm text-gray-500">{formatDateDMY(item.joined_date)}</td>
                      <td className="px-4 py-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            item.is_active ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-gray-100 text-gray-500 border border-gray-200'
                          }`}
                        >
                          {item.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="p-2 rounded-lg text-orange-500 hover:bg-orange-50 transition-colors"
                            title="แก้ไข"
                          >
                            <TbEdit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.employee_code)}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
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
      </section>
    </div>
  );
};

export default EmployeePage;