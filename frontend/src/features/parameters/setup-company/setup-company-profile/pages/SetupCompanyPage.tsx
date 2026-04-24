import { useEffect, useMemo, useState } from 'react';
import { TbEdit, TbX, TbBuilding, TbTrash, TbPlus } from 'react-icons/tb';
import Swal from 'sweetalert2';

import FormInput from '../../../setup-product/shared/components/FormInput';
import FormSection from '../../../setup-product/shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useCompanySetup } from '../hooks/useCompanySetup';

interface CompanyProfileItem {
  id: number;
  licenseKey: string;
  companyName: string;
  addressLine: string;
  phoneNumber: string;
  taxId: string;
  email: string;
}

interface CompanySetupFormData {
  licenseKey: string;
  companyName: string;
  addressLine: string;
  phoneNumber: string;
  taxId: string;
  email: string;
}

const defaultFormData: CompanySetupFormData = {
  licenseKey: '',
  companyName: '',
  addressLine: '',
  phoneNumber: '',
  taxId: '',
  email: '',
};

const SetupCompanyPage = () => {
  const { data, loading, error } = useCompanySetup();
  const [items, setItems] = useState<CompanyProfileItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CompanySetupFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['licenseKey', 'companyName', 'phoneNumber', 'taxId'],
      }),
    [items, searchTerm]
  );

  useEffect(() => {
    if (!data) return;

    setItems((prev) => {
      if (prev.length > 0) return prev;

      return [
        {
          id: data.companyId,
          licenseKey: data.licenseKey,
          companyName: data.companyName,
          addressLine: data.addressLine,
          phoneNumber: data.phoneNumber,
          taxId: data.taxId,
          email: data.email,
        },
      ];
    });
  }, [data]);

  const validateForm = () => {
    if (!formData.licenseKey || !formData.companyName || !formData.phoneNumber) {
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
      setItems((prev) => prev.map((item) => (item.id === editingId ? { ...item, ...formData } : item)));
    } else {
      const newItem: CompanyProfileItem = {
        id: Date.now(),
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
    setEditingId(item.id);
    setFormData({
      licenseKey: item.licenseKey,
      companyName: item.companyName,
      addressLine: item.addressLine,
      phoneNumber: item.phoneNumber,
      taxId: item.taxId,
      email: item.email,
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
                value={formData.licenseKey}
                onChange={(value) => setFormData({ ...formData, licenseKey: String(value) })}
                required
              />
              <FormInput
                label="ชื่อบริษัท"
                placeholder="ระบุชื่อบริษัท"
                value={formData.companyName}
                onChange={(value) => setFormData({ ...formData, companyName: String(value) })}
                required
              />
              <FormInput
                label="เบอร์โทรศัพท์"
                placeholder="ระบุเบอร์โทรศัพท์"
                type="tel"
                value={formData.phoneNumber}
                onChange={(value) => setFormData({ ...formData, phoneNumber: String(value) })}
                required
              />
              <div className="md:col-span-2 lg:col-span-3">
                <FormInput
                  label="ที่อยู่"
                  placeholder="ระบุที่อยู่บริษัท"
                  type="textarea"
                  rows={3}
                  value={formData.addressLine}
                  onChange={(value) => setFormData({ ...formData, addressLine: String(value) })}
                />
              </div>
              <FormInput
                label="เลขประจำตัวผู้เสียภาษี"
                placeholder="ระบุเลขประจำตัวผู้เสียภาษี"
                value={formData.taxId}
                onChange={(value) => setFormData({ ...formData, taxId: String(value) })}
              />
              <FormInput
                label="E-mail"
                placeholder="example@company.com"
                type="email"
                value={formData.email}
                onChange={(value) => setFormData({ ...formData, email: String(value) })}
              />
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
        title="รายการข้อมูลบริษัท"
        icon={TbBuilding}
        rightContent={
          <div className="w-80">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา License, ชื่อบริษัท, เบอร์โทร, เลขภาษี..."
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
                    <tr key={item.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-4 text-sm text-gray-700">{item.licenseKey}</td>
                      <td className="px-4 py-4 text-sm text-gray-700">{item.companyName}</td>
                      <td className="px-4 py-4 text-sm text-gray-700">{item.phoneNumber}</td>
                      <td className="px-4 py-4 text-sm text-gray-700">{item.taxId || '-'}</td>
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
                            onClick={() => handleDelete(item.id)}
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

export default SetupCompanyPage;