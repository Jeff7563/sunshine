import { useState, useMemo } from 'react';
import { TbEdit, TbTrash, TbX, TbBuildingBank } from 'react-icons/tb';
import { FaBuildingColumns } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { FinanceCompany, FinanceCompanyFormData } from '../types';
import { FINANCE_COMPANY_MOCK_DATA } from '../mocks/financeCompany.mocks';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const initialData: FinanceCompany[] = [
  {
    id: 1,
    financeCode: "FIN001",
    financeName: "บริษัท ไฟแนนซ์ กรุงเทพ จำกัด",
    address1: "789 ถนนสาทรแขวงสามเสนใน",
    address2: "กรุงเทพมหานคร 10500",
    phone: "02-555-1234",
    taxId: "4567890123456",
    organizationType: "head-office",
    insuranceCommission: 5.0,
    compulsoryInsuranceCommission: 3.0,
    salesStaffCommission: 2.0,
    compulsoryInsuranceSalesStaffCommission: 1.5,
  },
  {
    id: 2,
    financeCode: "FIN002",
    financeName: "บริษัท ไฟแนนซ์ กรุงเทพ จำกัด",
    address1: "321 ถนนสาทรแขวงสามเสนใน",
    address2: "อำเภอเมือง จังหวัดชลบุรี 20000",
    phone: "03-877-6543",
    taxId: "6543210987654",
    organizationType: "branch",
    branch: "สาขาใต้",
    insuranceCommission: 4.0,
    compulsoryInsuranceCommission: 2.5,
    salesStaffCommission: 2.0,
    compulsoryInsuranceSalesStaffCommission: 1.5,
  },
];

const defaultFormData: FinanceCompanyFormData = {
  financeCode: "",
  financeName: "",
  address1: "",
  address2: "",
  phone: "",
  financeCommission: 0,
  debtorAccountCode: "",
  taxId: "",
  organizationType: "head-office",
  branch: "",
  commissionCalculationMethod: "installment-years",
  fixYears: undefined,
};

const FinanceSetup = () => {
  const [items, setItems] = useState<FinanceCompany[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FinanceCompanyFormData>(defaultFormData);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["financeCode", "financeName", "phone", "taxId"],
      }),
    [items, searchTerm]
  );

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
              handleDelete(item.id);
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
    if (!formData.financeCode || !formData.financeName || !formData.phone) {
      await Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกข้อมูลที่จำเป็นทั้งหมด");
      return;
    }

    if (formData.commissionCalculationMethod === "fix-years" && !formData.fixYears) {
      await Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาระบุจำนวนปีที่จะซืน");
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

    await Alert.success(
      editingId ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
      editingId ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว" : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
    );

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
      fixYears: item.fixYears,
    });
    setShowForm(true);
    document.getElementById("form-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?", "ยืนยันการลบ");
    if (!result.isConfirmed) return;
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
          placeholder="ค้นหารหัสบริษัท, ชื่อบริษัท, เบอร์โทร..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="บริษัท ไฟแนนซ์" subtitle="Setup Finance Companies - จัดการข้อมูลบริษัท ไฟแนนซ์" icon={TbBuildingBank} />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId ? "แก้ไขข้อมูลบริษัท" : "เพิ่มข้อมูลบริษัท"}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="รหัสบริษัท"
              placeholder="เช่น FIN001, FIN002"
              value={formData.financeCode}
              onChange={(value) => setFormData({ ...formData, financeCode: String(value) })}
              required
            />
            <FormInput
              label="ชื่อบริษัท"
              placeholder="ระบุชื่อบริษัท"
              value={formData.financeName}
              onChange={(value) => setFormData({ ...formData, financeName: String(value) })}
              required
            />
            <FormInput
              label="ที่อยู่ 1"
              placeholder="ที่อยู่ 1"
              value={formData.address1}
              onChange={(value) => setFormData({ ...formData, address1: String(value) })}
            />
            <FormInput
              label="ที่อยู่ 2"
              placeholder="ที่อยู่ 2"
              value={formData.address2}
              onChange={(value) => setFormData({ ...formData, address2: String(value) })}
            />
            <FormInput
              label="เบอร์โทร"
              placeholder="เบอร์โทร"
              value={formData.phone}
              onChange={(value) => setFormData({ ...formData, phone: String(value) })}
              required
            />
            <FormInput
              label="เลขประจำตัวภาษี"
              placeholder="เลขประจำตัวภาษี"
              value={formData.taxId}
              onChange={(value) => setFormData({ ...formData, taxId: String(value) })}
            />

            <div className="md:col-span-2 lg:col-span-3">
              <span className="block text-sm font-medium text-gray-700">ประเภทองค์กร</span>
              <select
                value={formData.organizationType}
                onChange={(e) => setFormData({ ...formData, organizationType: e.target.value, branch: "" })}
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
                value={formData.branch}
                onChange={(value) => setFormData({ ...formData, branch: String(value) })}
              />
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <span className="block text-sm font-medium text-gray-700">วิธีคำนวน</span>
              <select
                value={formData.commissionCalculationMethod}
                onChange={(e) => setFormData({ ...formData, commissionCalculationMethod: e.target.value })}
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
                value={formData.fixYears}
                onChange={(value) => setFormData({ ...formData, fixYears: Number(value) })}
              />
            )}
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
            >
              {editingId ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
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
        title="รายการบริษัท"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaBuildingColumns}
        columns={columns}
        data={filteredItems}
        loading={false}
        headerActions={headerActions}
      />
    </div>
  );
};

export default FinanceSetup;
