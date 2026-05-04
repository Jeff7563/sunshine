import { useState, useMemo } from 'react';
import { TbEdit, TbTrash, TbX } from 'react-icons/tb';
import { FaPlus, FaFloppyDisk, FaListUl } from 'react-icons/fa6';
import Swal from 'sweetalert2';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import OrganizationTypeRadio from '../../shared/components/OrganizationTypeRadio';
import TransferButton from '../../shared/components/TransferButton';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { CreditorProfile, CreditorProfileFormData } from '../types';
import { CREDITOR_PROFILE_MOCK_DATA, CREDITOR_PROFILE_INITIAL_FORM } from '../mocks/creditorProfile.mocks';

const CreditorProfileSetup = () => {
  const [items, setItems] = useState<CreditorProfile[]>(CREDITOR_PROFILE_MOCK_DATA);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CreditorProfileFormData>(CREDITOR_PROFILE_INITIAL_FORM);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['creditorCode', 'creditorName', 'phone', 'taxId'],
      }),
    [items, searchTerm]
  );

  const handleSubmit = () => {
    if (!formData.creditorCode || !formData.creditorName || !formData.phone) {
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
      const newItem: CreditorProfile = { id: items.reduce((max, i) => Math.max(max, i.id), 0) + 1, ...formData };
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

  const handleEdit = (item: CreditorProfile) => {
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
    setFormData(CREDITOR_PROFILE_INITIAL_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const handleTransfer = () => {
    Swal.fire({
      icon: 'info',
      title: 'ฟังก์ชันโอนข้อมูล',
      text: 'ฟังก์ชันโอนข้อมูลไปแฟ้มลูกหนี้ (ยังไม่ทำงาน)',
      confirmButtonColor: '#f97316',
    });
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
        title={editingId ? 'แก้ไขข้อมูลประวัติเจ้าหนี้' : 'เพิ่มประวัติเจ้าหนี้ใหม่'}
        className="transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Basic Information Group */}
          <div className="lg:col-span-3 space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">ประเภทเจ้าหนี้</label>
            <div className="flex items-center gap-8">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="creditorType"
                  value="individual"
                  checked={formData.creditorType === 'individual'}
                  onChange={(e) =>
                    setFormData({ ...formData, creditorType: e.target.value as 'individual' | 'legal-entity' })
                  }
                  className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                />
                <span className="text-sm text-gray-700">บุคคล</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="creditorType"
                  value="legal-entity"
                  checked={formData.creditorType === 'legal-entity'}
                  onChange={(e) =>
                    setFormData({ ...formData, creditorType: e.target.value as 'individual' | 'legal-entity' })
                  }
                  className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                />
                <span className="text-sm text-gray-700">นิติบุคคล</span>
              </label>
            </div>
          </div>

          {/* Contact Information */}
          <FormInput
            label="รหัสเจ้าหนี้"
            placeholder="ระบุรหัสเจ้าหนี้"
            value={formData.creditorCode}
            onChange={(value) => setFormData({ ...formData, creditorCode: String(value) })}
            required
          />
          <FormInput
            label="ชื่อเจ้าหนี้"
            placeholder="ระบุชื่อเจ้าหนี้"
            value={formData.creditorName}
            onChange={(value) => setFormData({ ...formData, creditorName: String(value) })}
            required
          />
          <FormInput
            label="เบอร์โทรศัพท์"
            placeholder="ระบุเบอร์โทรศัพท์"
            type="tel"
            value={formData.phone}
            onChange={(value) => setFormData({ ...formData, phone: String(value) })}
            required
          />

          {/* Address Section */}
          <div className="lg:col-span-2">
            <FormInput
              label="ที่อยู่"
              placeholder="ระบุที่อยู่"
              value={formData.address}
              onChange={(value) => setFormData({ ...formData, address: String(value) })}
            />
          </div>
          <FormInput
            label="E-mail "
            placeholder="example@example.com"
            type="email"
            value={formData.email}
            onChange={(value) => setFormData({ ...formData, email: String(value) })}
          />

          {/* Credit & Financial Info */}
          <FormInput
            label="เครดิต(วัน)"
            placeholder="ระบุจำนวนวัน"
            type="number"
            value={formData.creditDays}
            onChange={(value) => setFormData({ ...formData, creditDays: Number(value) })}
          />
          <FormInput
            label="ส่วนลด (%)"
            placeholder="ระบุเปอร์เซ็นต์"
            type="number"
            value={formData.discount}
            onChange={(value) => setFormData({ ...formData, discount: Number(value) })}
          />
          <div className="lg:col-span-3 space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Default การชำระเงิน</label>
            <div className="flex items-center gap-8">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="defaultPaymentMethod"
                  value="cash"
                  checked={formData.defaultPaymentMethod === 'cash'}
                  onChange={(e) =>
                    setFormData({ ...formData, defaultPaymentMethod: e.target.value as 'cash' | 'credit' | 'advance' })
                  }
                  className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                />
                <span className="text-sm text-gray-700">ชำระเงินสด</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="defaultPaymentMethod"
                  value="credit"
                  checked={formData.defaultPaymentMethod === 'credit'}
                  onChange={(e) =>
                    setFormData({ ...formData, defaultPaymentMethod: e.target.value as 'cash' | 'credit' | 'advance' })
                  }
                  className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                />
                <span className="text-sm text-gray-700">ชำระโดยเครดิต</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="defaultPaymentMethod"
                  value="advance"
                  checked={formData.defaultPaymentMethod === 'advance'}
                  onChange={(e) =>
                    setFormData({ ...formData, defaultPaymentMethod: e.target.value as 'cash' | 'credit' | 'advance' })
                  }
                  className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                />
                <span className="text-sm text-gray-700">ชำระล่วงหน้า</span>
              </label>
            </div>
          </div>

          {/* Account & Tax Information */}
          <FormInput
            label="รหัสบัญชี"
            placeholder="ระบุรหัสบัญชี"
            value={formData.accountCode}
            onChange={(value) => setFormData({ ...formData, accountCode: String(value) })}
          />
          <FormInput
            label="รหัสด้านลูกหนี้"
            placeholder="ระบุรหัสด้านลูกหนี้"
            value={formData.debtorAccountCode}
            onChange={(value) => setFormData({ ...formData, debtorAccountCode: String(value) })}
          />
          <FormInput
            label="เลขประจำตัวผู้เสียภาษี"
            placeholder="ระบุเลขประจำตัวผู้เสียภาษี"
            value={formData.taxId}
            onChange={(value) => setFormData({ ...formData, taxId: String(value) })}
          />

          {/* Organization Type */}
          <div className="lg:col-span-3">
            <OrganizationTypeRadio
              value={formData.organizationType}
              onChange={(value) => setFormData({ ...formData, organizationType: value })}
              branchValue={formData.branch}
              onBranchChange={(value) => setFormData({ ...formData, branch: value })}
            />
          </div>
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
          <div className="ml-auto">
            <TransferButton onClick={handleTransfer} text="โอนข้อมูลไปแฟ้มลูกหนี้" />
          </div>
        </div>
      </FormSection>
      )}

      {/* Data Table Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-950 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <FaListUl className="text-orange-400 w-3.5 h-3.5" />
              รายการประวัติเจ้าหนี้
            </h3>
          </div>
          <span className="text-white text-xs font-bold">{filteredItems.length} รายการ</span>
        </div>
        <div className="px-6 py-3 bg-orange-50/20 border-b border-orange-100 flex items-center justify-end">
          <div className="w-72">
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหารหัส, ชื่อเจ้าหนี้, เบอร์โทร..." />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-4 py-4 text-left">รหัสเจ้าหนี้</th>
                <th className="px-4 py-4 text-left">ชื่อเจ้าหนี้</th>
                <th className="px-4 py-4 text-left">ประเภท</th>
                <th className="px-4 py-4 text-left">โทรศัพท์</th>
                <th className="px-4 py-4 text-left">เครดิต(วัน)</th>
                <th className="px-4 py-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 font-medium">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-orange-50/40 transition-all">
                  <td className="px-4 py-4 text-sm font-semibold text-gray-700">{item.creditorCode}</td>
                  <td className="px-4 py-4 text-sm font-medium text-gray-600">{item.creditorName}</td>
                  <td className="px-4 py-4 text-sm font-medium text-gray-500">
                    {item.creditorType === 'individual' ? 'บุคคล' : 'นิติบุคคล'}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">{item.phone}</td>
                  <td className="px-4 py-4 text-sm font-medium text-gray-500">{item.creditDays} วัน</td>
                  <td className="px-4 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 rounded-lg text-orange-500 hover:bg-orange-50 transition-colors"
                        title="แก้ไข"
                      >
                        <TbEdit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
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
      </section>
    </div>
  );
};

export default CreditorProfileSetup;