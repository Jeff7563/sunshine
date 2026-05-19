import { useState, useMemo, useRef, useEffect } from 'react';
import { TbPlus, TbX, TbShieldCheck } from 'react-icons/tb';
import { FaShield, FaFloppyDisk, FaPlus } from 'react-icons/fa6';
import { BiUser } from 'react-icons/bi';
import Swal from 'sweetalert2';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import OrganizationTypeRadio from '../../shared/components/OrganizationTypeRadio';
import TransferButton from '../../shared/components/TransferButton';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { MOCK_INSURANCE_COMPANIES_DETAIL, INITIAL_INSURANCE_COMPANY_FORM } from '@/mocks';
import type { InsuranceCompany, InsuranceCompanyFormData } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import IsActive from '@/features/parameters/shared/components/IsActive';
import ActionButtons from '../../../shared/components/ActionButtons';


const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const InsuranceSetup = () => {
  const [items, setItems] = useState<InsuranceCompany[]>(MOCK_INSURANCE_COMPANIES_DETAIL as any);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<InsuranceCompanyFormData>(INITIAL_INSURANCE_COMPANY_FORM as any);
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
        searchFields: ['companyCode', 'companyName', 'phone', 'taxId'],
      }),
    [items, searchTerm]
  );

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);


  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  const columns: ColumnDefinition<InsuranceCompany>[] = [
    {
      header: 'รหัสบริษัท',
      key: 'companyCode',
      width: '15%',
    },
    {
      header: 'ชื่อบริษัท',
      key: 'companyName',
      width: '30%',
    },
    {
      header: 'ที่อยู่',
      key: 'address1',
      width: '20%',
      render: (item: InsuranceCompany) => item.address1 || '-',
    },
    {
      header: 'เบอร์โทรศัพท์',
      key: 'address2',
      width: '20%',
      render: (item: InsuranceCompany) => item.address2 || '-',
    },
    {
      header: 'เบอร์โทร',
      key: 'phone',
      width: '12%',
      render: (item: InsuranceCompany) => item.phone || '-',
    },
    {
      header: 'เลขประจำตัวภาษี',
      key: 'taxId',
      width: '12%',
      render: (item: InsuranceCompany) => item.taxId || '-',
    },
    {
      header: 'ประเภทองค์กร',
      key: 'organizationType',
      width: '12%',
      render: (item: InsuranceCompany) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          item.organizationType === 'head-office'
            ? 'bg-orange-50 text-orange-700'
            : 'bg-blue-50 text-blue-700'
        }`}>
          {item.organizationType === 'head-office' ? 'สำนักงาน' : 'สาขา'}
        </span>
      ),
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '8%',
      render: (item: InsuranceCompany) => (
        <span className={item.is_active ? 'text-green-600' : 'text-red-600'}>
          {item.is_active ? 'เปิด' : 'ปิด'}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '10%',
      render: (item: InsuranceCompany) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const handleSubmit = async () => {
    if (!formData.companyCode || !formData.companyName) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด');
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
    setFormData(INITIAL_INSURANCE_COMPANY_FORM as any);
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

      <DashboardMainTable
        title="รายการบริษัทประกันภัย"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaShield}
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

export default InsuranceSetup;