import { useState, useMemo, useRef } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX, TbBuilding } from 'react-icons/tb';
import { FaBuilding } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import IsActive from '../../../shared/components/IsActive';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useSetupBranch } from '../hooks/useSetupBranch';
import type { BranchFormData } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const emptyForm: BranchFormData = {
  branch_code: '',
  branch_name: '',
  address: '',
  org_type: '',
  company_name: '',
  branch_order: '',
  branch_code_short: '',
  province: '',
  phone_number: '',
  email: '',
  is_active: true,
};

const BranchSetup = () => {
  const { items, loading, error, addItem, updateItem, deleteItem } = useSetupBranch();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<BranchFormData>({ ...emptyForm });
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['branch_code', 'branch_name'],
      }),
    [items, searchTerm]
  );

  const columns: ColumnDefinition<typeof items[0]>[] = [
    {
      header: 'รหัสสาขา',
      key: 'branch_code',
      width: '12%',
    },
    {
      header: 'ชื่อสาขา',
      key: 'branch_name',
      width: '15%',
    },
    {
      header: 'ที่อยู่สาขา',
      key: 'address',
      width: '18%',
      render: (item) => item.address || '-',
    },
    {
      header: 'ประเภทองค์กร',
      key: 'org_type',
      width: '10%',
      render: (item) => item.org_type || '-',
    },
    {
      header: 'ชื่อบริษัท',
      key: 'company_name',
      width: '12%',
      render: (item) => item.company_name || '-',
    },
    {
      header: 'ลำดับ',
      key: 'branch_order',
      width: '8%',
      align: 'center',
      render: (item) => item.branch_order ?? '-',
    },
    {
      header: 'รหัสย่อ',
      key: 'branch_code_short',
      width: '10%',
      render: (item) => item.branch_code_short || '-',
    },
    {
      header: 'จังหวัด',
      key: 'province',
      width: '10%',
      render: (item) => item.province || '-',
    },
    {
      header: 'เบอร์โทร',
      key: 'phone_number',
      width: '10%',
      render: (item) => item.phone_number || '-',
    },
    {
      header: 'E-mail',
      key: 'email',
      width: '10%',
      render: (item) => item.email || '-',
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '8%',
      render: (item) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {item.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '10%',
      render: (item) => (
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
              handleDelete(item.branch_id);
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

  const handleSubmit = async () => {
    if (!formData.branch_code || !formData.branch_name) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด');
      return;
    }
    setSubmitting(true);
    try {
      const success = editingId
        ? await updateItem(editingId, formData)
        : await addItem(formData);
      if (success) {
        await Alert.success(
          editingId ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
          editingId ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
        );
        resetForm();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?', 'ยืนยันการลบ');
    if (!result.isConfirmed) return;
    const success = await deleteItem(id);
    if (success) {
      await Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
    }
  };

  const handleEdit = (item: typeof items[0]) => {
    setEditingId(item.branch_id);
    setFormData({
      branch_code: item.branch_code,
      branch_name: item.branch_name,
      address: item.address,
      org_type: item.org_type ?? '',
      company_name: item.company_name ?? '',
      branch_order: item.branch_order ?? '',
      branch_code_short: item.branch_code_short ?? '',
      province: item.province ?? '',
      phone_number: item.phone_number ?? '',
      email: item.email ?? '',
      is_active: item.is_active,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetForm = () => {
    setFormData({ ...emptyForm });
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
          เพิ่มข้อมูล
        </button>
      )}
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัสสาขา, ชื่อสาขา..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <SetupPageHeader title="รหัสสาขา" subtitle="Setup Branch Codes - จัดการข้อมูลสาขา" icon={TbBuilding} />

      {/* Form Section */}
      {(showForm || editingId !== null) && (
      <FormSection
        ref={formSectionRef}
        title={editingId ? 'แก้ไขข้อมูลสาขา' : 'เพิ่มสาขาใหม่'}
        className="transition-all"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <FormInput
            label="ชื่อสาขา"
            placeholder="ชื่อสาขา"
            value={formData.branch_name}
            onChange={(value) => setFormData({ ...formData, branch_name: String(value) })}
            required
          />
          <div className="lg:row-span-2">
            <FormInput
              label="ที่อยู่สาขา"
              placeholder="ที่อยู่สาขา"
              type="textarea"
              rows={5}
              value={formData.address}
              onChange={(value) => setFormData({ ...formData, address: String(value) })}
            />
          </div>
          <FormInput
            label="ประเภทองค์กร"
            placeholder="เช่น สำนักงานใหญ่ หรือ สาขา"
            value={formData.org_type}
            onChange={(value) => setFormData({ ...formData, org_type: String(value) })}
          />
          <FormInput
            label="ชื่อบริษัท"
            placeholder="ชื่อบริษัท"
            value={formData.company_name}
            onChange={(value) => setFormData({ ...formData, company_name: String(value) })}
          />
          <FormInput
            label="ลำดับการแสดงผลของสาขา"
            placeholder="เช่น 1"
            value={formData.branch_order}
            onChange={(value) => setFormData({ ...formData, branch_order: value === '' ? '' : Number(value) })}
            type="number"
          />
          <FormInput
            label="รหัสย่อสาขา"
            placeholder="เช่น BR-001"
            value={formData.branch_code}
            onChange={(value) => setFormData({ ...formData, branch_code: String(value) })}
            required
          />
          <FormInput
            label="รหัสเรียกภายใน"
            placeholder="รหัสเรียกภายใน"
            value={formData.branch_code_short}
            onChange={(value) => setFormData({ ...formData, branch_code_short: String(value) })}
          />
          <FormInput
            label="จังหวัด"
            placeholder="จังหวัด"
            value={formData.province}
            onChange={(value) => setFormData({ ...formData, province: String(value) })}
          />
          <FormInput
            label="เบอร์โทร"
            placeholder="เบอร์โทร"
            value={formData.phone_number}
            onChange={(value) => setFormData({ ...formData, phone_number: String(value) })}
            type="tel"
          />
          <FormInput
            label="E-mail สาขา"
            placeholder="name@company.com"
            value={formData.email}
            onChange={(value) => setFormData({ ...formData, email: String(value) })}
            type="email"
          />
          <div>
            <IsActive value={formData.is_active} onChange={(v) => setFormData({ ...formData, is_active: v })} />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              'กำลังบันทึก...'
            ) : editingId ? (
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
        title="รายการสาขา"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaBuilding}
        columns={columns}
        data={filteredItems}
        loading={loading}
        headerActions={headerActions}
      />
    </div>
  );
};

export default BranchSetup;
