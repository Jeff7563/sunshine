import { useRef } from 'react';
import { TbUsers } from "react-icons/tb";
import { FaListUl } from 'react-icons/fa6';

import FormInput from '@/components/setup/FormInput';
import FormSection from '@/components/setup/FormSection';
import OrganizationTypeRadio from '@/features/parameters/setup-company/shared/components/OrganizationTypeRadio';
import SearchFilter from '@/components/setup/SearchFilter';
import SetupPageHeader from '@/components/setup/SetupPageHeader';
import type { CreditorProfile } from '@/regionAPI/og/og_creditor_profile/types';
import { DashboardMainTable, BodyText } from '@/components';
import type { ColumnDefinition  } from '@/components';
import NotifySave from '@/components/notifysave/NotifySave';
import ActionButtons from '@/components/setup/ActionButtons';
import { useCreditorProfilePage } from '@/regionAPI/og/og_creditor_profile/useCreditorProfilePage';

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const CreditorProfileSetup = () => {
  const formSectionRef = useRef<HTMLDivElement>(null);

  const {
    editingId,
    formData,
    setFormData,
    searchTerm,
    setSearchTerm,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
    error,
  } = useCreditorProfilePage();

  const handleEditWithScroll = (item: CreditorProfile) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const columns: ColumnDefinition<CreditorProfile>[] = [
    {
      header: 'ชื่อผู้จำหน่าย',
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
      header: 'เบอร์โทรศัพท์',
      key: 'phone',
      width: '20%',
    },
    {
      header: 'เครดิต (วัน)',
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
        <ActionButtons
          onEdit={() => handleEditWithScroll(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหาชื่อผู้จำหน่าย, เบอร์โทรศัพท์..."
        />
      </div>
      </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="ประวัติเจ้าหนี้" subtitle="Setup Creditor Profiles - จัดการข้อมูลประวัติเจ้าหนี้ทั้งหมดในระบบ" icon={TbUsers} />

      <FormSection
        ref={formSectionRef}
        title={editingId ? 'แก้ไขข้อมูลรายละเอียดเจ้าหนี้' : 'เพิ่มข้อมูลรายละเอียดเจ้าหนี้'}
        className="transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-3 space-y-1.5">
            <BodyText as="label" className="block text-sm font-medium text-gray-600 leading-tight">ประเภทเจ้าหนี้</BodyText>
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
                  className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                />
                <BodyText as="span">บุคคล</BodyText>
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
                  className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                />
                <BodyText as="span">นิติบุคคล</BodyText>
              </label>
            </div>
          </div>

        <FormInput
          label="ชื่อผู้จำหน่าย"
          placeholder="ระบุชื่อผู้จำหน่าย"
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
          allowDigitsOnly
          maxLength={10}
        />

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
          allowNoThai
        />


          <FormInput
            label="เครดิต (วัน)"
            placeholder="ระบุจำนวนวัน"
            type="number"
            value={formData.creditDays}
            onChange={(value) => setFormData({ ...formData, creditDays: Number(value) })}
          />
          <FormInput
            label="ส่วนลด (%)"
            placeholder="ระบุส่วนลดที่ได้รับ"
            type="number"
            value={formData.discount}
            onChange={(value) => setFormData({ ...formData, discount: Number(value) })}
          />
          <div className="lg:col-span-3 space-y-1.5">
            <BodyText as="label" className="block text-sm font-medium text-gray-600 leading-tight">Default วิธีการชำระเงิน</BodyText>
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
                  className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                />
                <BodyText as="span">เงินสดทันที</BodyText>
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
                  className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                />
                <BodyText as="span">เงินเชื่อเครดิต</BodyText>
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
                  className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                />
                <BodyText as="span">เงินมัดจำล่วงหน้า</BodyText>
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
          label="รหัสบัญชีเจ้าหนี้"
          placeholder="ระบุรหัสบัญชีเจ้าหนี้"
          value={formData.debtorAccountCode}
          onChange={(value) => setFormData({ ...formData, debtorAccountCode: String(value) })}
        />
        <FormInput
          label="เลขที่ผู้เสียภาษี/เลขที่บัตร"
          placeholder="ระบุเลขที่ผู้เสียภาษี 13 หลัก"
          value={formData.taxId}
          onChange={(value) => setFormData({ ...formData, taxId: String(value) })}
          allowDigitsOnly
          maxLength={13}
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

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable
        title="รายการประวัติเจ้าหนี้ทั้งหมด"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        error={error}
        headerActions={headerActions}
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: PAGE_SIZE_OPTIONS,
        }}
      />
    </div>
  );
};

export default CreditorProfileSetup;
