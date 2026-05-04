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
import type { FinanceCompany, FinanceCompanyFormData } from '../types';
import { BiUser } from 'react-icons/bi';

const initialData: FinanceCompany[] = [
  {
    id: 1,
    financeCode: 'FIN001',
    financeName: 'บริษัท ไฟแนนซ์ กรุงเทพ จำกัด',
    address1: '789 ถนนพหลโยธิน แขวงสามเสนใน',
    address2: 'กรุงเทพมหานคร 10400',
    phone: '02-555-1234',
    financeCommission: 3.5,
    debtorAccountCode: 'ACCT-FIN-001',
    taxId: '4567890123456',
    organizationType: 'head-office',
    commissionCalculationMethod: 'installment-years',
  },
  {
    id: 2,
    financeCode: 'FIN002',
    financeName: 'บริษัท ไฟแนนซ์ ชลบุรี จำกัด',
    address1: '321 ถนนเจ้าฟ้า ตำบลบางปลาสร้อย',
    address2: 'อำเภอเมือง จังหวัดชลบุรี 20000',
    phone: '038-123-456',
    financeCommission: 4.0,
    debtorAccountCode: 'ACCT-FIN-002',
    taxId: '6543210987654',
    organizationType: 'branch',
    branch: 'สาขาศรีราชา',
    commissionCalculationMethod: 'fix-years',
    fixYears: 3,
  },
];

const defaultFormData: FinanceCompanyFormData = {
  financeCode: '',
  financeName: '',
  address1: '',
  address2: '',
  phone: '',
  financeCommission: 0,
  debtorAccountCode: '',
  taxId: '',
  organizationType: 'head-office',
  branch: '',
  commissionCalculationMethod: 'installment-years',
  fixYears: undefined,
};

const FinanceSetup = () => {
  const [items, setItems] = useState<FinanceCompany[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FinanceCompanyFormData>(defaultFormData);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['financeCode', 'financeName', 'phone', 'taxId'],
      }),
    [items, searchTerm]
  );

  const handleSubmit = () => {
    if (!formData.financeCode || !formData.financeName || !formData.phone) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด',
        confirmButtonColor: '#f97316',
      });
      return;
    }

    if (formData.commissionCalculationMethod === 'fix-years' && !formData.fixYears) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณาระบุจำนวนปี',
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
      const newItem: FinanceCompany = { id: Date.now(), ...formData };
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

  const handleEdit = (item: FinanceCompany) => {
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
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const handleTransfer = () => {
    Swal.fire({
      icon: 'info',
      title: 'ฟังก์ชันโอนข้อมูล',
      text: 'ฟังก์ชันโอนข้อมูล (ยังไม่ทำงาน)',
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
        title={editingId ? 'แก้ไขข้อมูลบริษัทไฟแนนซ์' : 'เพิ่มบริษัทไฟแนนซ์ใหม่'}
        className="transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="รหัสไฟแนนซ์"
            placeholder="ระบุรหัสไฟแนนซ์"
            value={formData.financeCode}
            onChange={(value) => setFormData({ ...formData, financeCode: String(value) })}
            required
          />
          <FormInput
            label="ชื่อไฟแนนซ์"
            placeholder="ระบุชื่อบริษัทไฟแนนซ์"
            value={formData.financeName}
            onChange={(value) => setFormData({ ...formData, financeName: String(value) })}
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
          <div className="lg:col-span-2">
            <FormInput
              label="ที่อยู่ 1"
              placeholder="ระบุที่อยู่บรรทัดที่ 1"
              value={formData.address1}
              onChange={(value) => setFormData({ ...formData, address1: String(value) })}
            />
          </div>
          <div className="lg:col-span-2 lg:col-start-1">
            <FormInput
              label="ที่อยู่ 2"
              placeholder="ระบุที่อยู่บรรทัดที่ 2"
              value={formData.address2}
              onChange={(value) => setFormData({ ...formData, address2: String(value) })}
            />
          </div>
          <FormInput
            label="% ค่าคอมไฟแนนซ์"
            placeholder="ระบุเปอร์เซ็นต์"
            type="number"
            value={formData.financeCommission}
            onChange={(value) => setFormData({ ...formData, financeCommission: Number(value) })}
          />
          <FormInput
            label="รหัสบัญชีลูกหนี้ไฟแนนซ์"
            placeholder="ระบุรหัสบัญชี"
            value={formData.debtorAccountCode}
            onChange={(value) => setFormData({ ...formData, debtorAccountCode: String(value) })}
          />
          <FormInput
            label="เลขประจำตัวผู้เสียภาษี"
            placeholder="ระบุเลขประจำตัวผู้เสียภาษี"
            value={formData.taxId}
            onChange={(value) => setFormData({ ...formData, taxId: String(value) })}
          />
          <div className="lg:col-span-3">
            <OrganizationTypeRadio
              value={formData.organizationType}
              onChange={(value) => setFormData({ ...formData, organizationType: value })}
              branchValue={formData.branch}
              onBranchChange={(value) => setFormData({ ...formData, branch: value })}
            />
          </div>
          <div className="lg:col-span-3 space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">วิธีคำนวณค่าคอมไฟแนนซ์</label>
            <div className="flex items-center gap-8">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="commissionCalculationMethod"
                  value="installment-years"
                  checked={formData.commissionCalculationMethod === 'installment-years'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      commissionCalculationMethod: e.target.value as 'installment-years' | 'fix-years',
                      fixYears: undefined,
                    })
                  }
                  className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                />
                <span className="text-sm text-gray-700">ยึดตามจำนวนปีที่ผ่อน</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="commissionCalculationMethod"
                  value="fix-years"
                  checked={formData.commissionCalculationMethod === 'fix-years'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      commissionCalculationMethod: e.target.value as 'installment-years' | 'fix-years',
                    })
                  }
                  className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                />
                <span className="text-sm text-gray-700">Fix จำนวนปี</span>
              </label>
            </div>
            {formData.commissionCalculationMethod === 'fix-years' && (
              <div className="mt-2">
                <FormInput
                  label="จำนวนปี"
                  placeholder="ระบุจำนวนปี"
                  type="number"
                  value={formData.fixYears || ''}
                  onChange={(value) => setFormData({ ...formData, fixYears: Number(value) })}
                  required
                />
              </div>
            )}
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
            <TransferButton onClick={handleTransfer} />
          </div>
          <div>
            <button
              onClick={handleTransfer}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 hover:border-gray-400 active:scale-95"
            >
              <BiUser className="w-4 h-4" />
              สร้างประวัติลูกหนี้
            </button>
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
              รายการบริษัทไฟแนนซ์
            </h3>
          </div>
          <span className="text-white text-xs font-bold">{filteredItems.length} รายการ</span>
        </div>
        <div className="px-6 py-3 bg-orange-50/20 border-b border-orange-100 flex items-center justify-end">
          <div className="w-72">
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหารหัส, ชื่อบริษัท, เบอร์โทร..." />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-4 py-4 text-left">รหัสไฟแนนซ์</th>
                <th className="px-4 py-4 text-left">ชื่อบริษัทไฟแนนซ์</th>
                <th className="px-4 py-4 text-left">ประเภทองค์กร</th>
                <th className="px-4 py-4 text-left">โทรศัพท์</th>
                <th className="px-4 py-4 text-left">% ค่าคอมไฟแนนซ์</th>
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
                  <td className="px-4 py-4 text-sm font-semibold text-gray-700">{item.financeCode}</td>
                  <td className="px-4 py-4 text-sm font-medium text-gray-600">{item.financeName}</td>
                  <td className="px-4 py-4 text-sm font-medium text-gray-500">
                    {item.organizationType === 'head-office' ? 'สำนักงานใหญ่' : `สาขาที่ ${item.branch || '-'}`}
                  </td>
                  <td className="px-4 py-4 text-sm font-medium text-gray-500">{item.phone}</td>
                  <td className="px-4 py-4 text-sm font-medium text-gray-500">{item.financeCommission}%</td>
                  <td className="px-4 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 rounded-lg text-primary-600 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                        title="แก้ไข"
                      >
                        <TbEdit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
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

export default FinanceSetup;