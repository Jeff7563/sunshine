import { useState, useMemo, useRef, useEffect } from 'react';
import { TbEdit, TbTrash, TbX, TbPlus, TbUsers } from 'react-icons/tb';
import { FaListUl } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import OrganizationTypeRadio from '../../shared/components/OrganizationTypeRadio';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import { filterItems } from '../../../shared/utils/filterUtils';
import { MOCK_CREDITORS, INITIAL_CREDITOR_FORM } from '@/mocks';
import type { CreditorProfile, CreditorProfileFormData } from '../types';
import { CREDITOR_PROFILE_MOCK_DATA, CREDITOR_PROFILE_INITIAL_FORM } from '../mocks/creditorProfile.mocks';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const CreditorProfileSetup = () => {
  const [items, setItems] = useState<CreditorProfile[]>(MOCK_CREDITORS as any);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CreditorProfileFormData>(INITIAL_CREDITOR_FORM as any);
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
        searchFields: ['creditorName', 'phone', 'taxId'],
      }),
    [items, searchTerm]
  );

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Calculate paginated data
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  const handleSubmit = () => {
    if (!formData.creditorName || !formData.phone) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด');
      return;
    }

    const saveData: Omit<CreditorProfile, 'id'> = {
      ...formData,
      creditDays: formData.creditDays === '' ? 0 : formData.creditDays,
      discount: formData.discount === '' ? 0 : formData.discount,
    };

    if (editingId) {
      setItems((prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...saveData } : item))
      );
      setEditingId(null);
    } else {
      const newItem: CreditorProfile = { id: items.reduce((max, i) => Math.max(max, i.id), 0) + 1, ...saveData };
      setItems((prev) => [...prev, newItem]);
    }

    Alert.success(
      editingId ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      editingId ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว'
    );

    resetForm();
  };

  const handleEdit = (item: CreditorProfile) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?').then((result) => {
      if (result.isConfirmed) {
        setItems((prev) => prev.filter((item) => item.id !== id));
        Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
      }
    });
  };

  const resetForm = () => {
    setFormData(INITIAL_CREDITOR_FORM as any);
    setEditingId(null);
    setShowForm(false);
  };

  const columns: ColumnDefinition<CreditorProfile>[] = [
    {
      header: 'ชื่อเจ้าหนี้',
      key: 'creditorName',
      width: '35%',
    },
    {
      header: 'ประเภท',
      render: (item: CreditorProfile) => (
        <span className="text-sm font-medium text-gray-500">
          {item.creditorType === 'individual' ? 'บุคคล' : 'นิติบุคคล'}
        </span>
      ),
      width: '20%',
    },
    {
      header: 'โทรศัพท์',
      key: 'phone',
      width: '20%',
    },
    {
      header: 'เครดิต(วัน)',
      render: (item: CreditorProfile) => (
        <span className="text-sm font-medium text-gray-500">{item.creditDays} วัน</span>
      ),
      align: 'center',
      width: '15%',
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '10%',
      render: (item: CreditorProfile) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(item);
            }}
            className="p-2 rounded-lg text-orange-500 hover:bg-orange-50 transition-colors"
            title="แก้ไข"
          >
            <TbEdit className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(item.id);
            }}
            className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
            title="ลบ"
          >
            <TbTrash className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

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
          placeholder="ค้นหาชื่อเจ้าหนี้, เบอร์โทร..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="ประวัติเจ้าหนี้" subtitle="Setup Creditor Profiles - จัดการข้อมูลประวัติเจ้าหนี้" icon={TbUsers} />

      {/* Form Section */}
      {(showForm || editingId !== null) && (
      <FormSection
        ref={formSectionRef}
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

      
          <FormInput
            label="เครดิต(วัน)"
            placeholder="ระบุจำนวนวัน"
            type="number"
            value={formData.creditDays}
            onChange={(value) => setFormData({ ...formData, creditDays: value === '' ? '' : Number(value) })}
          />
          <FormInput
            label="ส่วนลด (%)"
            placeholder="ระบุเปอร์เซ็นต์"
            type="number"
            value={formData.discount}
            onChange={(value) => setFormData({ ...formData, discount: value === '' ? '' : Number(value) })}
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
            className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            {editingId ? 'อัพเดตข้อมูล' : 'บันทึกข้อมูล'}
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
        </div>
      </FormSection>
      )}

      <DashboardMainTable
        title="รายการประวัติเจ้าหนี้"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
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

export default CreditorProfileSetup;