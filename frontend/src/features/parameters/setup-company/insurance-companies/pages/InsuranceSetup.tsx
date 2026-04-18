import { useState, useMemo } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX } from 'react-icons/tb';
import Swal from 'sweetalert2';

import FormInput from '../../../setup-product/shared/components/FormInput';
import FormSection from '../../../setup-product/shared/components/FormSection';
import OrganizationTypeRadio from '../../shared/components/OrganizationTypeRadio';
import TransferButton from '../../shared/components/TransferButton';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { InsuranceCompany, InsuranceCompanyFormData } from '../type';
import { BiUser } from 'react-icons/bi';

const initialData: InsuranceCompany[] = [
  {
    id: 1,
    companyCode: 'INS001',
    companyName: 'บริษัท ประกันภัย แห่งประเทศไทย จำกัด',
    address1: '123 ถนนสาทร แขวงสีลม เขตบางรัก',
    address2: 'กรุงเทพมหานคร 10500',
    phone: '02-123-4567',
    taxId: '1234567890123',
    organizationType: 'head-office',
    insuranceCommission: 5.0,
    compulsoryInsuranceCommission: 3.0,
    salesStaffCommission: 2.0,
    compulsoryInsuranceSalesStaffCommission: 1.5,
  },
  {
    id: 2,
    companyCode: 'INS002',
    companyName: 'บริษัท ประกันภัย เจนเนอรัล จำกัด',
    address1: '456 ถนนพระราม 4 แขวงคลองเตย',
    address2: 'กรุงเทพมหานคร 10110',
    phone: '02-987-6543',
    taxId: '9876543210987',
    organizationType: 'branch',
    branch: 'สาขาหลักสี่',
    insuranceCommission: 4.5,
    compulsoryInsuranceCommission: 2.5,
    salesStaffCommission: 1.8,
    compulsoryInsuranceSalesStaffCommission: 1.2,
  },
];

const defaultFormData: InsuranceCompanyFormData = {
  companyCode: '',
  companyName: '',
  address1: '',
  address2: '',
  phone: '',
  taxId: '',
  organizationType: 'head-office',
  branch: '',
  insuranceCommission: 0,
  compulsoryInsuranceCommission: 0,
  salesStaffCommission: 0,
  compulsoryInsuranceSalesStaffCommission: 0,
};

const InsuranceSetup = () => {
  const [items, setItems] = useState<InsuranceCompany[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<InsuranceCompanyFormData>(defaultFormData);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['companyCode', 'companyName', 'phone', 'taxId'],
      }),
    [items, searchTerm]
  );

  const handleSubmit = () => {
    if (!formData.companyCode || !formData.companyName || !formData.phone) {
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
      const newItem: InsuranceCompany = { id: Date.now(), ...formData };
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

  const handleEdit = (item: InsuranceCompany) => {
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
      text: 'ฟังก์ชันโอนข้อมูลไปแฟ้มเจ้าหนี้ (ยังไม่ทำงาน)',
      confirmButtonColor: '#f97316',
    });
  };

  return (
    <div className="space-y-6">
      {!showForm && !editingId && (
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

      {/* Form Section */}
      {(showForm || editingId !== null) && (
      <FormSection
        id="form-section"
        title={editingId ? 'แก้ไขข้อมูลบริษัทประกันภัย' : 'เพิ่มบริษัทประกันภัยใหม่'}
        className="transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="รหัสบริษัท"
            placeholder="ระบุรหัสบริษัท"
            value={formData.companyCode}
            onChange={(value) => setFormData({ ...formData, companyCode: String(value) })}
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
          <FormInput
            label="% ค่าคอมประกัน"
            placeholder="ระบุเปอร์เซ็นต์"
            type="number"
            value={formData.insuranceCommission}
            onChange={(value) => setFormData({ ...formData, insuranceCommission: Number(value) })}
          />
          <FormInput
            label="% ค่าคอม พรบ."
            placeholder="ระบุเปอร์เซ็นต์"
            type="number"
            value={formData.compulsoryInsuranceCommission}
            onChange={(value) =>
              setFormData({ ...formData, compulsoryInsuranceCommission: Number(value) })
            }
          />
          <FormInput
            label="% ค่าคอม พนง. ขาย"
            placeholder="ระบุเปอร์เซ็นต์"
            type="number"
            value={formData.salesStaffCommission}
            onChange={(value) => setFormData({ ...formData, salesStaffCommission: Number(value) })}
          />
          <FormInput
            label="% ค่าคอม พรบ. พนง. ขาย"
            placeholder="ระบุเปอร์เซ็นต์"
            type="number"
            value={formData.compulsoryInsuranceSalesStaffCommission}
            onChange={(value) =>
              setFormData({ ...formData, compulsoryInsuranceSalesStaffCommission: Number(value) })
            }
          />
        </div>

        <div className="flex items-center gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            {editingId ? (
              <>
                <TbEdit className="w-4 h-4" />
                บันทึกการแก้ไข
              </>
            ) : (
              <>
                บันทึกข้อมูล
              </>
            )}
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
      <FormSection
        title="รายการบริษัทประกันภัย"
        rightContent={
          <div className="w-80">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อบริษัท, เบอร์โทร..."
            />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  รหัสบริษัท
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  ชื่อบริษัท
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  ประเภทองค์กร
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  โทรศัพท์
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  % ค่าคอมประกัน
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
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-4 text-sm font-medium text-gray-900">{item.companyCode}</td>
                  <td className="px-4 py-4 text-sm text-gray-700">{item.companyName}</td>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    {item.organizationType === 'head-office' ? 'สำนักงานใหญ่' : `สาขาที่ ${item.branch || '-'}`}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">{item.phone}</td>
                  <td className="px-4 py-4 text-sm text-gray-700">{item.insuranceCommission}%</td>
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
      </FormSection>
    </div>
  );
};

export default InsuranceSetup;