import { useState, useMemo, useEffect } from 'react';
import { TbX, TbBuildingBank } from "react-icons/tb";
import { FaBuildingColumns } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import OrganizationTypeRadio from '../../shared/components/OrganizationTypeRadio';
import TransferButton from '../../shared/components/TransferButton';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { FinanceCompany, FinanceCompanyFormData, OrganizationType } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import type { CommissionCalculationMethod } from '../types';
import ActionButtons from '../../../shared/components/ActionButtons';
import SetupAddButton from '../../../shared/components/SetupAddButton';
import IsActive from '../../../shared/components/IsActive';
import { financeCompanyApi } from '../services/financeCompanyApi';
import { validateForm, financeCompanySchema } from '../../../../../utils/validation';
import LookupInput from '../../../../../components/LookupInput';
import type { LookupColumn } from '../../../../../components/LookupModal';
import {
  chartOfAccountsApi,
  type ChartOfAccountLookupItem,
} from '../../vendor-companies/services/chartOfAccountsApi';


const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const FINANCE_LOOKUP_COLUMNS: LookupColumn[] = [
  { key: 'financeCode', label: 'รหัสไฟแนนซ์', width: '35%' },
  { key: 'financeName', label: 'ชื่อไฟแนนซ์', width: '65%' },
];

const ACCOUNT_LOOKUP_COLUMNS: LookupColumn[] = [
  { key: 'account_code', label: 'รหัสบัญชี', width: '35%' },
  { key: 'account_name', label: 'ชื่อบัญชี', width: '65%' },
];

const defaultFormData: FinanceCompanyFormData = {
  financeCode: '',
  financeName: '',
  address1: '',
  address2: '',
  phone: '',
  financeCommission: 0,
  compulsoryInsuranceCommission: 0,
  salesStaffCommission: 0,
  compulsoryInsuranceSalesStaffCommission: 0,
  debtorAccountCode: '',
  taxId: '',
  organizationType: 'head-office',
  branch: '',
  commissionCalculationMethod: 'installment-years',
  fixYears: undefined,
  isActive: true,
};

const FinanceSetup = () => {
  const [items, setItems] = useState<FinanceCompany[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FinanceCompanyFormData>(defaultFormData);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [accountLookupData, setAccountLookupData] = useState<
    ChartOfAccountLookupItem[]
  >([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await financeCompanyApi.getAll();
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  const loadLookupData = async () => {
    try {
      const accounts = await chartOfAccountsApi.getAll();
      setAccountLookupData(accounts);
    } catch {
      setAccountLookupData([]);
    }
  };

  const getFinanceDisplay = (code: string): string => {
    if (!code) return '';
    const finance = items.find((item) => item.financeCode === code);
    return finance ? `${code} - ${finance.financeName}` : code;
  };

  const getAccountDisplay = (code: string): string => {
    if (!code) return '';
    const account = accountLookupData.find(
      (item) => String(item.account_code) === code,
    );
    return account ? `${code} - ${String(account.account_name || '')}` : code;
  };

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["financeCode", "financeName", "phone", "taxId"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    loadData();
    loadLookupData();
  }, []);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  const columns: ColumnDefinition<FinanceCompany>[] = [
    {
      header: "รหัสไฟแนนซ์",
      key: "financeCode",
      width: "15%",
    },
    {
      header: "ชื่อไฟแนนซ์",
      key: "financeName",
      width: "30%",
    },
    {
      header: "เบอร์โทร",
      key: "phone",
      width: "15%",
      render: (item: FinanceCompany) => item.phone || "-",
    },
    {
      header: "เลขผู้เสียภาษี",
      key: "taxId",
      width: "12%",
      render: (item: FinanceCompany) => item.taxId || "-",
    },
    {
      header: "ประเภทองค์กร",
      key: "organizationType",
      width: "12%",
      render: (item: FinanceCompany) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          item.organizationType === "head-office"
            ? "bg-orange-50 text-orange-700"
            : "bg-blue-50 text-blue-700"
        }`}>
          {item.organizationType === "head-office" ? "สำนักงานใหญ่" : "สาขา"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item: FinanceCompany) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
    {
      header: "สถานะ",
      align: "center",
      width: "8%",
      render: (item: FinanceCompany) => (
        <span className={item.isActive ? 'text-green-600' : 'text-red-600'}>
          {item.isActive ? 'เปิด' : 'ปิด'}
        </span>
      ),
    },
  ];

  const handleSubmit = async () => {
    const errors = validateForm(financeCompanySchema, formData);
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors).find(
        (error) => typeof error === 'string',
      );
      await Alert.warning(
        'ข้อมูลไม่ครบถ้วน',
        (firstError as string) || 'กรุณาตรวจสอบข้อมูลที่กรอก',
      );
      return;
    }

    try {
      if (editingId !== null) {
        const updated = await financeCompanyApi.update(editingId, formData);
        setItems((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item)),
        );
        setEditingId(null);
      } else {
        const created = await financeCompanyApi.create(formData);
        setItems((prev) => [...prev, created]);
      }
    } catch {
      await Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลไฟแนนซ์ได้');
      return;
    }

    await Alert.success(
      editingId ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
      editingId
        ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
        : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
    );

    resetForm();
  };

  const mapFinanceToFormData = (item: FinanceCompany): FinanceCompanyFormData => ({
    financeCode: item.financeCode,
    financeName: item.financeName,
    address1: item.address1,
    address2: item.address2,
    phone: item.phone,
    taxId: item.taxId,
    organizationType: item.organizationType,
    branch: item.branch || '',
    financeCommission: item.financeCommission,
    compulsoryInsuranceCommission: item.compulsoryInsuranceCommission,
    salesStaffCommission: item.salesStaffCommission,
    compulsoryInsuranceSalesStaffCommission:
      item.compulsoryInsuranceSalesStaffCommission,
    debtorAccountCode: item.debtorAccountCode,
    commissionCalculationMethod: item.commissionCalculationMethod,
    fixYears: item.fixYears,
    isActive: item.isActive,
  });

  const handleFinanceLookupSelect = (item: FinanceCompany) => {
    setFormData(mapFinanceToFormData(item));
  };

  const handleEdit = (item: FinanceCompany) => {
    setEditingId(item.id);
    setFormData(mapFinanceToFormData(item));
    setShowForm(true);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?", "ยืนยันการลบ");
    if (!result.isConfirmed) return;
    await financeCompanyApi.delete(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
    await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัส, ชื่อ, เบอร์โทร..."
        />
      </div>
      {!showForm && editingId === null && (
        <SetupAddButton onClick={() => setShowForm(true)} />
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="บริษัทไฟแนนซ์" subtitle="Setup Finance Companies - จัดการข้อมูลบริษัทไฟแนนซ์" icon={TbBuildingBank} />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId ? "แก้ไขข้อมูลไฟแนนซ์" : "เพิ่มข้อมูลไฟแนนซ์ใหม่"}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <LookupInput
              label="รหัสไฟแนนซ์"
              placeholder="คลิกเพื่อค้นหารหัสไฟแนนซ์..."
              value={formData.financeCode}
              displayValue={getFinanceDisplay(formData.financeCode)}
              onChange={(value) => setFormData({ ...formData, financeCode: value })}
              onSelect={(item: FinanceCompany) => handleFinanceLookupSelect(item)}
              lookupColumns={FINANCE_LOOKUP_COLUMNS}
              lookupData={items}
              lookupTitle="ค้นหารหัสไฟแนนซ์"
              required
            />
            <FormInput
              label="ชื่อไฟแนนซ์"
              placeholder="ระบุชื่อไฟแนนซ์"
              value={formData.financeName}
              onChange={(value) =>
                setFormData({ ...formData, financeName: String(value) })
              }
              required
            />
            <FormInput
              label="ที่อยู่ 1"
              placeholder="ที่อยู่ 1"
              value={formData.address1}
              onChange={(value) =>
                setFormData({ ...formData, address1: String(value) })
              }
            />
            <FormInput
              label="ที่อยู่ 2"
              placeholder="ที่อยู่ 2"
              value={formData.address2}
              onChange={(value) =>
                setFormData({ ...formData, address2: String(value) })
              }
            />
            <FormInput
              label="เบอร์โทร"
              placeholder="เบอร์โทร"
              value={formData.phone}
              onChange={(value) =>
                setFormData({ ...formData, phone: String(value) })
              }
              required
              allowDigitsOnly
              maxLength={10}
            />
            <LookupInput
              label="รหัสบัญชีลูกหนี้ไฟแนนซ์"
              placeholder="คลิกเพื่อค้นหารหัสบัญชี..."
              value={formData.debtorAccountCode}
              displayValue={getAccountDisplay(formData.debtorAccountCode)}
              onChange={(value) =>
                setFormData({ ...formData, debtorAccountCode: String(value) })
              }
              onSelect={(item: ChartOfAccountLookupItem) =>
                setFormData({
                  ...formData,
                  debtorAccountCode: String(item.account_code),
                })
              }
              lookupColumns={ACCOUNT_LOOKUP_COLUMNS}
              lookupData={accountLookupData}
              lookupTitle="ค้นหารหัสบัญชีลูกหนี้ไฟแนนซ์"
            />
            <FormInput
              label="เลขผู้เสียภาษี"
              placeholder="เลขผู้เสียภาษี"
              value={formData.taxId}
              onChange={(value) =>
                setFormData({ ...formData, taxId: String(value) })
              }
              allowDigitsOnly
            />
            <div className="lg:col-span-3 flex items-center gap-3">
              <span className="block text-sm font-medium text-gray-700">ประเภทองค์กร</span>
              <select
                value={formData.organizationType}
                onChange={(e) => setFormData({ ...formData, organizationType: e.target.value as OrganizationType, branch: "" })}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                <option value="head-office">สำนักงานใหญ่</option>
                <option value="branch">สาขา</option>
              </select>
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <FormInput
                label="สาขา"
                placeholder="รหัสสาขา"
                value={formData.branch ?? ""}
                onChange={(value) =>
                  setFormData({ ...formData, branch: String(value) })
                }
              />
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <span className="block text-sm font-medium text-gray-700">วิธีคำนวณค่าคอมมิสชัน</span>
              <select
                value={formData.commissionCalculationMethod}
                onChange={(e) => setFormData({ ...formData, commissionCalculationMethod: e.target.value as CommissionCalculationMethod })}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                <option value="installment-years">ตามงวด</option>
                <option value="fix-years">แบบปีคงที่</option>
              </select>
            </div>

            {formData.commissionCalculationMethod === "fix-years" && (
              <FormInput
                label="จำนวนปี"
                placeholder="จำนวนปีคงที่"
                type="number"
                value={formData.fixYears ?? ""}
                onChange={(value) =>
                  setFormData({
                    ...formData,
                    fixYears: value === '' ? undefined : (typeof value === 'string' ? parseFloat(value) : value),
                  })
                }
              />
            )}

            <div className="md:col-span-2 lg:col-span-3">
              <IsActive
                value={formData.isActive}
                onChange={(value) => setFormData({ ...formData, isActive: value })}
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
          </div>
        </FormSection>
      )}

      <DashboardMainTable
        title="รายการไฟแนนซ์"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaBuildingColumns}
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

export default FinanceSetup;
