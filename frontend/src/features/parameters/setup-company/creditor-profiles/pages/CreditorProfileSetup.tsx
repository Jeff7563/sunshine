import { useState, useMemo, useRef, useEffect } from 'react';
import { TbX, TbUsers, TbPlus } from "react-icons/tb";
import { FaListUl } from 'react-icons/fa6';
import Swal from 'sweetalert2';
import { Alert } from '../../../../../utils/sweetalert';
import { MOCK_CREDITORS as UI_CREDITORS, INITIAL_CREDITOR_FORM } from '@/mocks/partners';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import OrganizationTypeRadio from '../../shared/components/OrganizationTypeRadio';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { CreditorProfile, CreditorProfileFormData } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import ActionButtons from '../../../shared/components/ActionButtons';
import AddDataButton from '../../../shared/components/AddDataButton';

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const CreditorProfileSetup = () => {
  const [items, setItems] = useState<CreditorProfile[]>(UI_CREDITORS as any);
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
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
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
    setFormData(INITIAL_CREDITOR_FORM as any);
    setEditingId(null);
    setShowForm(false);
  };

  const columns: ColumnDefinition<CreditorProfile>[] = [
    {
      header: '????????????',
      key: 'creditorName',
      width: '35%',
    },
    {
      header: '??????',
      render: (item: CreditorProfile) => (
        <span className="text-sm font-medium text-gray-500">
          {item.creditorType === 'individual' ? '?????' : '?????????'}
        </span>
      ),
      width: '20%',
    },
    {
      header: '????????',
      key: 'phone',
      width: '20%',
    },
    {
      header: '??????(???)',
      render: (item: CreditorProfile) => (
        <span className="text-sm font-medium text-gray-500">{item.creditDays} ???</span>
      ),
      align: 'center',
      width: '15%',
    },
    {
      header: '??????',
      align: 'center',
      width: '10%',
      render: (item: CreditorProfile) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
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
          ???????????
        </button>
      )}
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="?????????????????, ????????..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="???????????????" subtitle="Setup Creditor Profiles - ???????????????????????????" icon={TbUsers} />

      {/* Form Section */}
      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId ? '??????????????????????????' : '????????????????????????'}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Basic Information Group */}
            <div className="lg:col-span-3 space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">??????????????</label>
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
                  <span className="text-sm text-gray-700">?????</span>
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
                  <span className="text-sm text-gray-700">?????????</span>
                </label>
              </div>
            </div>

            <FormInput
              label="????????????"
              placeholder="????????????????"
              value={formData.creditorName}
              onChange={(value) => setFormData({ ...formData, creditorName: String(value) })}
              required
            />
            <FormInput
              label="?????????????"
              placeholder="?????????????????"
              type="tel"
              value={formData.phone}
              onChange={(value) => setFormData({ ...formData, phone: String(value) })}
              required
            />

            {/* Address Section */}
            <div className="lg:col-span-2">
              <FormInput
                label="???????"
                placeholder="???????????"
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
              label="??????(???)"
              placeholder="????????????"
              type="number"
              value={formData.creditDays}
              onChange={(value) => setFormData({ ...formData, creditDays: Number(value) })}
            />
            <FormInput
              label="?????? (%)"
              placeholder="???????????????"
              type="number"
              value={formData.discount}
              onChange={(value) => setFormData({ ...formData, discount: Number(value) })}
            />
            <div className="lg:col-span-3 space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Default ???????????</label>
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
                  <span className="text-sm text-gray-700">??????????</span>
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
                  <span className="text-sm text-gray-700">?????????????</span>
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
                  <span className="text-sm text-gray-700">????????????</span>
                </label>
              </div>
            </div>


            <FormInput
              label="?????????"
              placeholder="?????????????"
              value={formData.accountCode}
              onChange={(value) => setFormData({ ...formData, accountCode: String(value) })}
            />
            <FormInput
              label="???????????????"
              placeholder="???????????????????"
              value={formData.debtorAccountCode}
              onChange={(value) => setFormData({ ...formData, debtorAccountCode: String(value) })}
            />
            <FormInput
              label="??????????????????????"
              placeholder="??????????????????????????"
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
              {editingId ? '????????????' : '????????????'}
            </button>
            {editingId && (
              <button
                onClick={resetForm}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
              >
                <TbX className="w-4 h-4" />
                ??????
              </button>
            )}
          </div>
        </FormSection>
      )}

      <DashboardMainTable
        title="?????????????????????"
        subtitle={`${filteredItems.length} ??????`}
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