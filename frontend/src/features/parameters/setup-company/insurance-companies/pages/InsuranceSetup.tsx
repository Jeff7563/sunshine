import { useState, useMemo, useRef, useEffect } from 'react';
import { TbPlus, TbX, TbShieldCheck } from 'react-icons/tb';
import { FaShield } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import { filterItems } from '../../../shared/utils/filterUtils';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import IsActive from '@/features/parameters/shared/components/IsActive';
import ActionButtons from '../../../shared/components/ActionButtons';
import { useInsurverseCompany } from '@/regionAPI';
import type {
  OgSetInsurverseCompanyRecord as InsuranceCompany,
  OgSetInsurverseCompanyUpsertPayload as InsuranceCompanyFormData,
} from '@/regionAPI';

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const defaultFormData: InsuranceCompanyFormData = {
  insurverse_company_code: '',
  insurverse_company_name: '',
  insurverse_address_line1: '',
  insurverse_address_line2: '',
  insurverse_phone_number1: '',
  insurverse_phone_number2: '',
  insurverse_tax_id: '',
  insurverse_organization_type: 'head-office',
  insurverse_branch_no: '00000',
  insurverse_commission_insurance_pct: 0,
  insurverse_commission_compulsory_pct: 0,
  insurverse_commission_insurance_sales_pct: 0,
  insurverse_commission_compulsory_sales_pct: 0,
  insurverse_remark: '',
  insurverse_is_active: true,
};

const InsuranceSetup = () => {
  const {
    data: items,
    loading,
    createInsurverseCompany,
    updateInsurverseCompany,
    deleteInsurverseCompany,
  } = useInsurverseCompany();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<InsuranceCompanyFormData>(defaultFormData);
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
        searchFields: ['insurverse_company_code', 'insurverse_company_name'],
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
      key: 'insurverse_company_code',
      width: '15%',
    },
    {
      header: 'ชื่อบริษัท',
      key: 'insurverse_company_name',
      width: '30%',
    },
    {
      header: 'ที่อยู่ 1',
      key: 'insurverse_address_line1',
      width: '20%',
      render: (item: InsuranceCompany) => item.insurverse_address_line1 || '-',
    },
    {
      header: 'เบอร์โทรศัพท์',
      key: 'insurverse_phone_number1',
      width: '12%',
      render: (item: InsuranceCompany) => item.insurverse_phone_number1 || '-',
    },
    {
      header: 'เลขประจำตัวผู้เสียภาษี',
      key: 'insurverse_tax_id',
      width: '12%',
      render: (item: InsuranceCompany) => item.insurverse_tax_id || '-',
    },
    {
      header: 'ประเภทหน่วยงาน',
      key: 'insurverse_organization_type',
      width: '12%',
      render: (item: InsuranceCompany) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          item.insurverse_organization_type === 'head-office'
            ? 'bg-orange-50 text-orange-700'
            : 'bg-blue-50 text-blue-700'
        }`}>
          {item.insurverse_organization_type === 'head-office' ? 'สำนักงานใหญ่' : 'สาขา'}
        </span>
      ),
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '8%',
      render: (item: InsuranceCompany) => (
        <span className={item.insurverse_is_active ? 'text-green-600' : 'text-red-600'}>
          {item.insurverse_is_active ? 'ใช้งาน' : 'ไม่ใช้งาน'}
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
    if (!formData.insurverse_company_code || !formData.insurverse_company_name) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกรหัสบริษัทและชื่อบริษัทให้ครบถ้วน');
      return;
    }

    try {
      if (editingId) {
        await updateInsurverseCompany(editingId, formData);
        await Alert.success('บันทึกสำเร็จ', 'แก้ไขข้อมูลบริษัทประกันภัยเรียบร้อยแล้ว');
      } else {
        await createInsurverseCompany(formData);
        await Alert.success('บันทึกสำเร็จ', 'เพิ่มบริษัทประกันภัยเรียบร้อยแล้ว');
      }
      resetForm();
    } catch (err) {
      console.error(err);
      await Alert.error('ข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้');
    }
  };

  const handleEdit = (item: InsuranceCompany) => {
    setEditingId(item.id);
    setFormData({
      insurverse_company_code: item.insurverse_company_code,
      insurverse_company_name: item.insurverse_company_name,
      insurverse_address_line1: item.insurverse_address_line1,
      insurverse_address_line2: item.insurverse_address_line2,
      insurverse_phone_number1: item.insurverse_phone_number1,
      insurverse_phone_number2: item.insurverse_phone_number2,
      insurverse_tax_id: item.insurverse_tax_id,
      insurverse_organization_type: item.insurverse_organization_type,
      insurverse_branch_no: item.insurverse_branch_no,
      insurverse_commission_insurance_pct: item.insurverse_commission_insurance_pct,
      insurverse_commission_compulsory_pct: item.insurverse_commission_compulsory_pct,
      insurverse_commission_insurance_sales_pct: item.insurverse_commission_insurance_sales_pct,
      insurverse_commission_compulsory_sales_pct: item.insurverse_commission_compulsory_sales_pct,
      insurverse_remark: item.insurverse_remark,
      insurverse_is_active: item.insurverse_is_active,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณต้องการลบบริษัทประกันภัยนี้หรือไม่?', 'การดำเนินการนี้ไม่สามารถย้อนกลับได้');
    if (!result.isConfirmed) return;
    try {
      await deleteInsurverseCompany(id);
      await Alert.success('ลบสำเร็จ', 'ลบบริษัทประกันภัยเรียบร้อยแล้ว');
    } catch (err) {
      console.error(err);
      await Alert.error('ข้อผิดพลาด', 'ไม่สามารถลบข้อมูลได้');
    }
  };

  const resetForm = () => {
    setFormData(defaultFormData);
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
          เพิ่มบริษัทประกัน
        </button>
      )}
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัส, ชื่อบริษัท..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="ตั้งค่าบริษัทประกันภัย" subtitle="Setup Insurance Companies - จัดการข้อมูลบริษัทประกันภัยคู่สัญญา" icon={TbShieldCheck} />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId ? 'แก้ไขข้อมูลบริษัทประกันภัย' : 'เพิ่มข้อมูลบริษัทประกันภัย'}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="รหัสบริษัท"
              placeholder="เช่น INS001, INS002"
              value={formData.insurverse_company_code}
              onChange={(value) => setFormData({ ...formData, insurverse_company_code: String(value) })}
              required
            />
            <FormInput
              label="ชื่อบริษัท"
              placeholder="ชื่อบริษัทประกันภัย"
              value={formData.insurverse_company_name}
              onChange={(value) => setFormData({ ...formData, insurverse_company_name: String(value) })}
              required
            />
            <FormInput
              label="ที่อยู่ 1"
              placeholder="ที่อยู่บรรทัดที่ 1"
              value={formData.insurverse_address_line1 ?? ''}
              onChange={(value) => setFormData({ ...formData, insurverse_address_line1: String(value) })}
            />
            <FormInput
              label="ที่อยู่ 2"
              placeholder="ที่อยู่บรรทัดที่ 2"
              value={formData.insurverse_address_line2 ?? ''}
              onChange={(value) => setFormData({ ...formData, insurverse_address_line2: String(value) })}
            />
            <FormInput
              label="เบอร์โทรศัพท์"
              placeholder="เบอร์ติดต่อ"
              value={formData.insurverse_phone_number1 ?? ''}
              onChange={(value) => setFormData({ ...formData, insurverse_phone_number1: String(value) })}
            />
            <FormInput
              label="เลขประจำตัวผู้เสียภาษี"
              placeholder="เลขประจำตัวผู้เสียภาษี"
              value={formData.insurverse_tax_id ?? ''}
              onChange={(value) => setFormData({ ...formData, insurverse_tax_id: String(value) })}
            />
            <FormInput
              label="คอมมิชชันประกันภัยสมัครใจ %"
              placeholder="5.0"
              type="number"
              value={formData.insurverse_commission_insurance_pct ?? 0}
              onChange={(value) => setFormData({ ...formData, insurverse_commission_insurance_pct: Number(value) })}
            />
            <FormInput
              label="คอมมิชชันประกันภัย พ.ร.บ. %"
              placeholder="3.0"
              type="number"
              value={formData.insurverse_commission_compulsory_pct ?? 0}
              onChange={(value) => setFormData({ ...formData, insurverse_commission_compulsory_pct: Number(value) })}
            />
            <FormInput
              label="คอมมิชชันทีมขายประกันสมัครใจ %"
              placeholder="2.0"
              type="number"
              value={formData.insurverse_commission_insurance_sales_pct ?? 0}
              onChange={(value) => setFormData({ ...formData, insurverse_commission_insurance_sales_pct: Number(value) })}
            />
            <FormInput
              label="คอมมิชชันทีมขาย พ.ร.บ. %"
              placeholder="1.5"
              type="number"
              value={formData.insurverse_commission_compulsory_sales_pct ?? 0}
              onChange={(value) => setFormData({ ...formData, insurverse_commission_compulsory_sales_pct: Number(value) })}
            />
            <div className="md:col-span-2 lg:col-span-3 flex items-center gap-3">
              <span className="block text-sm font-medium text-gray-700">ประเภทหน่วยงาน</span>
              <select
                value={formData.insurverse_organization_type}
                onChange={(e) => setFormData({ ...formData, insurverse_organization_type: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                <option value="head-office">สำนักงานใหญ่</option>
                <option value="branch">สาขา</option>
              </select>
            </div>
            <div>
              <IsActive value={formData.insurverse_is_active ?? true} onChange={(v) => setFormData({ ...formData, insurverse_is_active: v })} />
            </div>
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
        title="รายการ...บริษัทประกันภัย"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaShield}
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

export default InsuranceSetup;
