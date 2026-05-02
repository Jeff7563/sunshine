import { useEffect, useMemo, useState } from 'react';
import { TbEdit, TbX, TbBuilding, TbTrash, TbPlus } from 'react-icons/tb';
import { FaListUl } from 'react-icons/fa6';
import Swal from 'sweetalert2';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useCompanySetup } from '../hooks/useCompanySetup';
import type { CompanyProfileItem, CompanySetupFormData } from '../types';

const defaultFormData: CompanySetupFormData = {
  license_key: '',
  company_name: '',
  address_line: '',
  phone_number: '',
  tax_id: '',
  email: '',
};

const SetupCompanyPage = () => {
  const { data, loading, error } = useCompanySetup();
  const [items, setItems] = useState<CompanyProfileItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CompanySetupFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['license_key', 'company_name', 'phone_number', 'tax_id'],
      }),
    [items, searchTerm]
  );

  useEffect(() => {
    if (!data) return;

    setItems((prev) => {
      if (prev.length > 0) return prev;

      return [
        {
          license_key: data.license_key,
          company_name: data.company_name,
          address_line: data.address_line,
          phone_number: data.phone_number,
          tax_id: data.tax_id,
          email: data.email,
        },
      ];
    });
  }, [data]);

  const validateForm = () => {
    if (!formData.license_key || !formData.company_name || !formData.phone_number) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอก License Key, ชื่อบริษัท และเบอร์โทรศัพท์',
        confirmButtonColor: '#f97316',
      });
      return false;
    }

    return true;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    if (editingId !== null) {
      setItems((prev) => prev.map((item) => (item.license_key === editingId ? { ...item, ...formData } : item)));
    } else {
      const newItem: CompanyProfileItem = {
        ...formData,
      };
      setItems((prev) => [...prev, newItem]);
    }

    Swal.fire({
      icon: 'success',
      title: editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      text: editingId !== null ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
      confirmButtonColor: '#f97316',
    });

    resetForm();
  };

  const handleEdit = (item: CompanyProfileItem) => {
    setEditingId(item.license_key);
    setFormData({
      license_key: item.license_key,
      company_name: item.company_name,
      address_line: item.address_line,
      phone_number: item.phone_number,
      tax_id: item.tax_id,
      email: item.email,
    });
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (licenseKey: string) => {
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
        setItems((prev) => prev.filter((item) => item.license_key !== licenseKey));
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

  return (
    <div className="space-y-6">
      {!showForm && editingId === null && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            <TbPlus className="w-4 h-4" />
            เพิ่มข้อมูล
          </button>
        </div>
      )}

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? 'แก้ไขข้อมูลบริษัท' : 'เพิ่มข้อมูลบริษัทใหม่'}
          icon={TbBuilding}
        >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <FormInput
                label="License Key"
                placeholder="ระบุ License Key"
                value={formData.license_key}
                onChange={(value) => setFormData({ ...formData, license_key: String(value) })}
                required
              />
              <FormInput
                label="ชื่อบริษัท"
                placeholder="ระบุชื่อบริษัท"
                value={formData.company_name}
                onChange={(value) => setFormData({ ...formData, company_name: String(value) })}
                required
              />
              <FormInput
                label="เบอร์โทรศัพท์"
                placeholder="ระบุเบอร์โทรศัพท์"
                type="tel"
                value={formData.phone_number}
                onChange={(value) => setFormData({ ...formData, phone_number: String(value) })}
                required
              />
              <div className="md:col-span-2 lg:col-span-3">
                <FormInput
                  label="ที่อยู่"
                  placeholder="ระบุที่อยู่บริษัท"
                  type="textarea"
                  rows={3}
                  value={formData.address_line}
                  onChange={(value) => setFormData({ ...formData, address_line: String(value) })}
                />
              </div>
              <FormInput
                label="เลขประจำตัวผู้เสียภาษี"
                placeholder="ระบุเลขประจำตัวผู้เสียภาษี"
                value={formData.tax_id}
                onChange={(value) => setFormData({ ...formData, tax_id: String(value) })}
              />
              <FormInput
                label="E-mail"
                placeholder="example@company.com"
                type="email"
                value={formData.email}
                onChange={(value) => setFormData({ ...formData, email: String(value) })}
              />
            </div>

            <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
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

      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-950 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <FaListUl className="text-orange-400 w-3.5 h-3.5" />
              รายการข้อมูลบริษัท
            </h3>
          </div>
          <span className="text-white text-xs font-bold">{filteredItems.length} รายการ</span>
        </div>
        <div className="px-6 py-3 bg-orange-50/20 border-b border-orange-100 flex items-center justify-end">
          <div className="w-72">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา License, ชื่อบริษัท, เบอร์โทร, เลขภาษี..."
            />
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
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    License Key
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    ชื่อบริษัท
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    เบอร์โทรศัพท์
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    เลขภาษี
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    E-mail
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                      {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item.license_key} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-4 text-sm text-gray-700">{item.license_key}</td>
                      <td className="px-4 py-4 text-sm text-gray-700">{item.company_name}</td>
                      <td className="px-4 py-4 text-sm text-gray-700">{item.phone_number}</td>
                      <td className="px-4 py-4 text-sm text-gray-700">{item.tax_id || '-'}</td>
                      <td className="px-4 py-4 text-sm text-gray-700">{item.email || '-'}</td>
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
                            onClick={() => handleDelete(item.license_key)}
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
      </section>
    </div>
  );
};

export default SetupCompanyPage;