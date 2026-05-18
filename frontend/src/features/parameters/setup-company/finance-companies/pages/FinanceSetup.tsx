import { useState, useMemo, useEffect } from 'react';
import { TbPlus, TbX, TbBuildingBank } from 'react-icons/tb';
import { FaBuildingColumns } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import { filterItems } from '../../../shared/utils/filterUtils';
import { MOCK_FINANCE_COMPANIES_DETAIL, INITIAL_FINANCE_COMPANY_FORM } from '@/mocks';
import type { FinanceCompany, FinanceCompanyFormData, OrganizationType } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import type { CommissionCalculationMethod } from '../types';
import ActionButtons from '../../../shared/components/ActionButtons';


const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const FinanceSetup = () => {
  const [items, setItems] = useState<FinanceCompany[]>(MOCK_FINANCE_COMPANIES_DETAIL as any);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FinanceCompanyFormData>(INITIAL_FINANCE_COMPANY_FORM as any);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["financeCode", "financeName", "phone", "taxId"],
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

  const columns: ColumnDefinition<FinanceCompany>[] = [
    {
      header: "รหัสบริษัท",
      key: "financeCode",
      width: "15%",
    },
    {
      header: "ชื่อบริษัท",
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
      header: "เลขประจำตัวภาษี",
      key: "taxId",
      width: "12%",
      render: (item: FinanceCompany) => item.taxId || "-",
    },
    {
      header: "ประเภทองค์กร",
      key: "organizationType",
      width: "12%",
      render: (item: FinanceCompany) => {
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          item.organizationType === "head-office"
            ? "bg-orange-50 text-orange-700"
            : "bg-blue-50 text-blue-700"
        }`}>
          {item.organizationType === "head-office" ? "สำนักงาน" : "สาขา"}
        </span>
      },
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
  ];

  const handleSubmit = async () => {
    if (!formData.financeCode || !formData.financeName || !formData.phone) {
      Swal.fire({
        icon: "warning",
        title: "ข้อมูลไม่ครบถ้วน",
        text: "กรุณากรอกข้อมูลที่จำเป็นทั้งหมด",
        confirmButtonColor: "#f97316",
      });
      return;
    }

    if (
      formData.commissionCalculationMethod === "fix-years" &&
      !formData.fixYears
    ) {
      Swal.fire({
        icon: "warning",
        title: "ข้อมูลไม่ครบถ้วน",
        text: "กรุณาระบุจำนวนปี",
        confirmButtonColor: "#f97316",
      });
      return;
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...item, ...formData } : item,
        ),
      );
      setEditingId(null);
    } else {
      const newItem: FinanceCompany = { id: Date.now(), ...formData };
      setItems((prev) => [...prev, newItem]);
    }

    Swal.fire({
      icon: "success",
      title: editingId ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
      text: editingId
        ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
        : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      confirmButtonColor: "#f97316",
    });

    resetForm();
  };

  const handleEdit = (item: FinanceCompany) => {
    setEditingId(item.id);
    setFormData({
      financeCode: item.financeCode,
      financeName: item.financeName,
      address1: item.address1,
      address2: item.address2,
      phone: item.phone,
      taxId: item.taxId,
      organizationType: item.organizationType,
      branch: item.branch || "",
      financeCommission: item.financeCommission,
      compulsoryInsuranceCommission: item.compulsoryInsuranceCommission,
      salesStaffCommission: item.salesStaffCommission,
      compulsoryInsuranceSalesStaffCommission: item.compulsoryInsuranceSalesStaffCommission,
      debtorAccountCode: item.debtorAccountCode,
      commissionCalculationMethod: item.commissionCalculationMethod,
      fixYears: item.fixYears,
    });
    setShowForm(true);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?", "ยืนยันการลบ");
    if (!result.isConfirmed) return;  
    setItems((prev) => prev.filter((item) => item.id !== id));
    await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
  };

  const resetForm = () => {
    setFormData(INITIAL_FINANCE_COMPANY_FORM as any);
    setEditingId(null);
    setShowForm(false);
  };

  const handleTransfer = () => {
    Swal.fire({
      icon: "info",
      title: "ฟังก์ชันโอนข้อมูล",
      text: "ฟังก์ชันโอนข้อมูล (ยังไม่ทำงาน)",
      confirmButtonColor: "#f97316",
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
          title={
            editingId ? "แก้ไขข้อมูลบริษัทไฟแนนซ์" : "เพิ่มบริษัทไฟแนนซ์ใหม่"
          }
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="รหัสไฟแนนซ์"
              placeholder="ระบุรหัสไฟแนนซ์"
              value={formData.financeCode}
              onChange={(value) =>
                setFormData({ ...formData, financeCode: String(value) })
              }
              required
            />
            <FormInput
              label="ชื่อไฟแนนซ์"
              placeholder="ระบุชื่อบริษัทไฟแนนซ์"
              value={formData.financeName}
              onChange={(value) =>
                setFormData({ ...formData, financeName: String(value) })
              }
              required
            />
            <FormInput
              label="เบอร์โทรศัพท์"
              placeholder="ระบุเบอร์โทรศัพท์"
              type="tel"
              value={formData.phone}
              onChange={(value) =>
                setFormData({ ...formData, phone: String(value) })
              }
              required
            />
            <div className="lg:col-span-2">
              <FormInput
                label="ที่อยู่ 1"
                placeholder="ระบุที่อยู่บรรทัดที่ 1"
                value={formData.address1}
                onChange={(value) =>
                  setFormData({ ...formData, address1: String(value) })
                }
              />
            </div>
            <div className="lg:col-span-2 lg:col-start-1">
              <FormInput
                label="ที่อยู่ 2"
                placeholder="ระบุที่อยู่บรรทัดที่ 2"
                value={formData.address2}
                onChange={(value) =>
                  setFormData({ ...formData, address2: String(value) })
                }
              />
            </div>

            <FormInput
              label="รหัสบัญชีลูกหนี้ไฟแนนซ์"
              placeholder="ระบุรหัสบัญชี"
              value={formData.debtorAccountCode}
              onChange={(value) =>
                setFormData({ ...formData, debtorAccountCode: String(value) })
              }
            />
            <FormInput
              label="เลขประจำตัวผู้เสียภาษี"
              placeholder="ระบุเลขประจำตัวผู้เสียภาษี"
              value={formData.taxId}
              onChange={(value) =>
                setFormData({ ...formData, taxId: String(value) })
              }
            />
            <div className="lg:col-span-3">
              <OrganizationTypeRadio
                value={formData.organizationType}
                onChange={(e) => setFormData({ ...formData, organizationType: e.target.value as OrganizationType, branch: "" })}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                <option value="head-office">สำนักงาน</option>
                <option value="branch">สาขา</option>
              </select>
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <span className="block text-sm font-medium text-gray-700">สาขา</span>
              <FormInput
                label="สาขา"
                placeholder="สาขาใต้"
                value={formData.branch ?? ""}
                onChange={(value) => setFormData({ ...formData, branch: String(value) })}
              />
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <span className="block text-sm font-medium text-gray-700">วิธีคำนวน</span>
              <select
                value={formData.commissionCalculationMethod}
                onChange={(e) => setFormData({ ...formData, commissionCalculationMethod: e.target.value as CommissionCalculationMethod })}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                <option value="installment-years">วิธีปี</option>
                <option value="fix-years">วิธีคงาย</option>
              </select>
            </div>

            {formData.commissionCalculationMethod === "fix-years" && (
              <FormInput
                label="จำนวนปี"
                placeholder="ระบุจำนวนปี"
                type="number"
                value={formData.fixYears ?? ""}
                onChange={(value) => setFormData({ ...formData, fixYears: Number(value) })}
              />
            )}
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
        title="รายการบริษัท"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaBuildingColumns}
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

export default FinanceSetup;
