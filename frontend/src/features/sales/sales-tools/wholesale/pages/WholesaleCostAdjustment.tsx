import { FaHandshake } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { LookupInput, SegmentedControl } from "@/components";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable, type ColumnDefinition } from "@/components";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchBar from "@/components/forms/SearchBar";
import type {
  WholesaleCostAdjustmentItem,
  WholesaleCostAdjustmentFormData,
} from "../types";

const INITIAL_FORM_DATA: WholesaleCostAdjustmentFormData = {
  branch_id: 0,
  contract_date: "",
  approval_number: "",
  contract_number: "",
  customer_id: "",
  customer_name: "",
  customer_first_name: "",
  customer_last_name: "",
  vat_type: "include",
  vat_rate: 7,
  payment_method: "",
  credit_term_days: "",
  due_date: "",
  salesperson_id: "",
  salesperson_name: "",
  sales_commission: "",
  vehicle_release_no: "",
  vehicle_release_date: "",
  is_active: true,
};

type BranchLookupItem = {
  branch_id: number;
  branch_name: string;
};

type CustomerLookupItem = {
  customer_id: string;
  customer_name: string;
  customer_address: string;
};

type SalespersonLookupItem = {
  salesperson_id: string;
  salesperson_name: string;
};

type VatLookupItem = {
  vat_id: number;
  vat_percentage: number;
};

type CommissionLookupItem = {
  commission_id: number;
  commission_rate: number;
  commission_name: string;
};

const branchLookupData: BranchLookupItem[] = [
  { branch_id: 1, branch_name: "สาขาหลัก (Main)" },
  { branch_id: 2, branch_name: "สาขาสุขุมวิท" },
  { branch_id: 3, branch_name: "สาขาสีลม" },
  { branch_id: 4, branch_name: "สาขาลาดพร้าว" },
  { branch_id: 5, branch_name: "สาขาบางนา" },
];

const customerLookupData: CustomerLookupItem[] = [
  { customer_id: "C001", customer_name: "สมชาย ใจดี", customer_address: "123 ถนนสุขุมวิท กรุงเทพฯ" },
  { customer_id: "C002", customer_name: "วิภาดา รักษ์ดี", customer_address: "456 ถนนสีลม กรุงเทพฯ" },
  { customer_id: "C003", customer_name: "ประยุทธ์ จริงใจ", customer_address: "789 ถนนพหลโยธิน กรุงเทพฯ" },
  { customer_id: "C004", customer_name: "นภา สุขสันต์", customer_address: "321 ถนนลาดพร้าว กรุงเทพฯ" },
  { customer_id: "C005", customer_name: "อนุชิต มั่นคง", customer_address: "654 ถนนบางนา กรุงเทพฯ" },
];

const salespersonLookupData: SalespersonLookupItem[] = [
  { salesperson_id: "S001", salesperson_name: "กิตติ สุขสันต์" },
  { salesperson_id: "S002", salesperson_name: "มานี มีตา" },
  { salesperson_id: "S003", salesperson_name: "สมศักดิ์ เข้มแข็ง" },
  { salesperson_id: "S004", salesperson_name: "วิชัย พาณิชย์" },
  { salesperson_id: "S005", salesperson_name: "สุดา รัตนา" },
];

const vatLookupData: VatLookupItem[] = [
  { vat_id: 1, vat_percentage: 0 },
  { vat_id: 2, vat_percentage: 7 },
  { vat_id: 3, vat_percentage: 10 },
];

const commissionLookupData: CommissionLookupItem[] = [
  { commission_id: 1, commission_rate: 0, commission_name: "ไม่รับค่านายหน้า" },
  { commission_id: 2, commission_rate: 3000, commission_name: "อัตราต่ำ (3,000)" },
  { commission_id: 3, commission_rate: 5000, commission_name: "อัตราปกติ (5,000)" },
  { commission_id: 4, commission_rate: 10000, commission_name: "อัตราสูง (10,000)" },
  { commission_id: 5, commission_rate: 15000, commission_name: "อัตราพิเศษ (15,000)" },
];

const getBranchDisplay = (branchId: number) => {
  if (!branchId) return "";
  const selected = branchLookupData.find((item) => item.branch_id === branchId);
  if (!selected) return String(branchId);
  return `${selected.branch_id} - ${selected.branch_name}`;
};

const getVatDisplay = (vatRate: number) => {
  if (vatRate === undefined || vatRate === null) return "";
  return `${vatRate}%`;
};

const getCustomerDisplay = (customerId: string) => {
  if (!customerId) return "";
  const selected = customerLookupData.find(
    (item) => item.customer_id === customerId,
  );
  if (!selected) return customerId;
  return `${selected.customer_id} - ${selected.customer_name}`;
};

const getSalespersonDisplay = (salespersonId: string) => {
  if (!salespersonId) return "";
  const selected = salespersonLookupData.find(
    (item) => item.salesperson_id === salespersonId,
  );
  if (!selected) return salespersonId;
  return `${selected.salesperson_id} - ${selected.salesperson_name}`;
};

const getCommissionDisplay = (commissionRate: number | "") => {
  if (commissionRate === "" || commissionRate === 0) return "";
  const rate = Number(commissionRate);
  const selected = commissionLookupData.find(
    (item) => item.commission_rate === rate,
  );
  if (!selected) return `${rate.toLocaleString()} บาท`;
  return `${selected.commission_name} `;
};

const paymentMethodOptions = [
  { value: "cash", label: "เงินสด" },
  { value: "transfer", label: "โอนเงิน" },
  { value: "cheque", label: "เช็ค" },
];




const WholesaleCostAdjustment = () => {
  const {
    editingId,
    showForm,
    setShowForm,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<
    WholesaleCostAdjustmentItem,
    WholesaleCostAdjustmentFormData
  >({
    initialData: [],
    initialForm: INITIAL_FORM_DATA,
    idField: "id",
    searchFields: [
      "branch_id",
      "approval_number",
      "contract_number",
      "customer_id",
      "customer_name",
      "salesperson_id",
    ],
    toFormData: (item) => {
      const customerName = item.customer_name ?? "";
      const nameParts = customerName.split(" ");
      const customerFirstName = nameParts[0] ?? "";
      const customerLastName = nameParts.slice(1).join(" ") || "";

      return {
        branch_id: item.branch_id,
        contract_date: item.contract_date,
        approval_number: item.approval_number ?? "",
        contract_number: item.contract_number,
        customer_id: item.customer_id,
        customer_name: customerName,
        customer_first_name: customerFirstName,
        customer_last_name: customerLastName,
        vat_type: item.vat_type,
        vat_rate: item.vat_rate,
        payment_method: item.payment_method ?? "",
        credit_term_days: item.credit_term_days ?? "",
        due_date: item.due_date,
        salesperson_id: item.salesperson_id ?? "",
        salesperson_name: item.salesperson_name ?? "",
        sales_commission: item.sales_commission ?? "",
        vehicle_release_no: item.vehicle_release_no ?? "",
        vehicle_release_date: item.vehicle_release_date ?? "",
        is_active: item.is_active ?? item.isActive !== false,
      };
    },
    toItem: (form, id) => ({
      id,
      branch_id: form.branch_id,
      branch_name:
        branchLookupData.find((b) => b.branch_id === form.branch_id)
          ?.branch_name ?? "",
      contract_date: form.contract_date,
      approval_number: form.approval_number,
      contract_number: form.contract_number,
      customer_id: form.customer_id,
      customer_name:
        form.customer_first_name +
        (form.customer_last_name ? ` ${form.customer_last_name}` : ""),
      vat_type: form.vat_type,
      vat_rate: form.vat_rate,
      payment_method: form.payment_method,
      credit_term_days: form.credit_term_days ? Number(form.credit_term_days) : 0,
      due_date: form.due_date,
      salesperson_id: form.salesperson_id,
      salesperson_name: form.salesperson_name,
      sales_commission: form.sales_commission ? Number(form.sales_commission) : 0,
      vehicle_release_no: form.vehicle_release_no,
      vehicle_release_date: form.vehicle_release_date,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.branch_id || !form.contract_number || !form.customer_id) {
        return "กรุณากรอกข้อมูลที่จำเป็น (สาขา, เลขที่สัญญา, ลูกค้า)";
      }
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบข้อมูลการแก้ไขต้นทุนขายส่งนี้?",
    entityLabel: "การแก้ไขต้นทุนขายส่ง",
  });

  const columns: ColumnDefinition<WholesaleCostAdjustmentItem>[] = [
    {
      header: "เลขที่อนุมัติ",
      key: "approval_number",
      width: "15%",
      render: (item) => (item.approval_number || "-") as string,
    },
    {
      header: "เลขที่สัญญา",
      key: "contract_number",
      width: "12%",
    },
    {
      header: "สาขา",
      key: "branch_id",
      width: "12%",
      render: (item) => getBranchDisplay(item.branch_id) || "-",
    },
    {
      header: "วันทำสัญญา",
      key: "contract_date",
      width: "12%",
    },
    {
      header: "รหัสลูกค้า",
      key: "customer_id",
      width: "12%",
    },
    {
      header: "ชื่อลูกค้า",
      key: "customer_name",
      render: (item) => (item.customer_name || "-") as string,
    },
    {
      header: "สถานะ",
      align: "center",
      width: "8%",
      render: (item) => (
        <span
          className={
            item.is_active !== false ? "text-green-600" : "text-red-600"
          }
        >
          {item.is_active !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "120px",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.id)}
          />
        </div>
      ),
    },
  ];

  const handleContractDateChange = (value: string | number) => {
    updateField("contract_date", value as string);
    if (formData.credit_term_days) {
      // const dueDate = calculateDueDate(value as string, Number(formData.credit_term_days));
      // updateField('due_date', dueDate);
    }
  };

  const handleCreditTermChange = (value: string | number) => {
    const days = Number(value) || 0;
    updateField("credit_term_days", days);
    if (formData.contract_date) {
      // const dueDate = calculateDueDate(formData.contract_date, days);
      // updateField('due_date', dueDate);
    }
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="แก้ไขต้นทุนขายส่ง"
        subtitle="จัดการข้อมูลการแก้ไขต้นทุนขายส่ง"
        icon={FaHandshake}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          {/* ข้อมูลสัญญาและสาขา */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลสัญญาและสาขา
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <LookupInput
                label="ทำสัญญาขายที่สาขา"
                placeholder="เลือกสาขา..."
                value={formData.branch_id ? String(formData.branch_id) : ""}
                displayValue={getBranchDisplay(formData.branch_id)}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField("branch_id", Number.isNaN(parsed) ? 0 : parsed);
                }}
                onSelect={(item) =>
                  updateField(
                    "branch_id",
                    Number((item as BranchLookupItem).branch_id ?? 0),
                  )
                }
                lookupColumns={[
                  { key: "branch_id", label: "Branch ID", width: "30%" },
                  { key: "branch_name", label: "ชื่อสาขา", width: "70%" },
                ]}
                lookupData={
                  branchLookupData as unknown as Record<string, unknown>[]
                }
                lookupTitle="เลือกสาขา"
                required
              />

              <FormInput
                label="วันทำสัญญา"
                placeholder="วัน/เดือน/ปี"
                value={formData.contract_date}
                onChange={handleContractDateChange}
                type="date"
                required
              />

              <FormInput
                label="เลขที่ใบอนุมัติ"
                placeholder="เช่น APP001"
                value={formData.approval_number}
                onChange={(v) => updateField("approval_number", v as string)}
              />

              <div className="w-auto">
                <FormInput
                  label="เลขที่สัญญา"
                  placeholder="เช่น WH-2024-001"
                  value={formData.contract_number}
                  onChange={(v) => updateField("contract_number", v as string)}
                  required
                />
              </div>
            </div>
          </div>

          {/* ข้อมูลลูกค้า */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลลูกค้า
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <LookupInput
                label="รหัสลูกค้า"
                placeholder="เลือกลูกค้า..."
                value={formData.customer_id}
                displayValue={getCustomerDisplay(formData.customer_id)}
                onChange={(value) => updateField("customer_id", value)}
                onSelect={(item) => {
                  const customer = item as CustomerLookupItem;
                  updateField("customer_id", customer.customer_id);
                  updateField("customer_name", customer.customer_name);
                  const nameParts = customer.customer_name.split(" ");
                  updateField("customer_first_name", nameParts[0] ?? "");
                  updateField(
                    "customer_last_name",
                    nameParts.slice(1).join(" ") || "",
                  );
                }}
                lookupColumns={[
                  { key: "customer_id", label: "รหัสลูกค้า", width: "30%" },
                  { key: "customer_name", label: "ชื่อ", width: "70%" },
                ]}
                lookupData={
                  customerLookupData as unknown as Record<string, unknown>[]
                }
                lookupTitle="เลือกลูกค้า"
                required
              />

              <div className="flex-grow">
                <FormInput
                  label="ชื่อ"
                  placeholder="ชื่อลูกค้าจะแสดงอัตโนมัติ"
                  value={formData.customer_first_name}
                  onChange={(v) => {
                    updateField("customer_first_name", v as string);
                    const fullName =
                      (v as string) +
                      (formData.customer_last_name
                        ? ` ${formData.customer_last_name}`
                        : "");
                    updateField("customer_name", fullName);
                  }}
                  readOnly
                />
              </div>
              <div className="flex-grow">
                <FormInput
                  label="นามสกุล"
                  placeholder="นามสกุลลูกค้าจะแสดงอัตโนมัติ"
                  value={formData.customer_last_name}
                  onChange={(v) => {
                    updateField("customer_last_name", v as string);
                    const fullName =
                      formData.customer_first_name +
                      ((v as string) ? ` ${v}` : "");
                    updateField("customer_name", fullName);
                  }}
                  readOnly
                />
              </div>
            </div>
          </div>

          {/* ข้อมูลภาษีและการชำระเงิน */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลภาษีและการชำระเงิน
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <SegmentedControl
                label="ต้องการป้อนจำนวนเงินแบบ"
                options={[
                  { label: "รวม VAT", value: "include" },
                  { label: "แยก VAT", value: "exclude" },
                ]}
                value={formData.vat_type}
                onChange={(v) =>
                  updateField("vat_type", v as "include" | "exclude")
                }
              />

              <LookupInput
                label="อัตราภาษี"
                placeholder="เลือกอัตราภาษี..."
                value={formData.vat_rate ? String(formData.vat_rate) : ""}
                displayValue={getVatDisplay(formData.vat_rate)}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField("vat_rate", Number.isNaN(parsed) ? 0 : parsed);
                }}
                onSelect={(item) =>
                  updateField("vat_rate", (item as VatLookupItem).vat_percentage)
                }
                lookupColumns={[
                  { key: "vat_id", label: "VAT ID", width: "30%" },
                  { key: "vat_percentage", label: "อัตราภาษี (%)", width: "70%" },
                ]}
                lookupData={
                  vatLookupData as unknown as Record<string, unknown>[]
                }
                lookupTitle="เลือกอัตราภาษี"
              />

              <FormInput
                label="การชำระเงิน"
                placeholder="เลือกวิธีชำระเงิน"
                value={formData.payment_method}
                onChange={(v) => updateField("payment_method", v as string)}
                type="select"
                options={paymentMethodOptions}
              />

              <FormInput
                label="เครดิต (วัน)"
                placeholder="จำนวนวันเครดิต"
                value={formData.credit_term_days}
                onChange={handleCreditTermChange}
                type="number"
              />

              <FormInput
                label="วันครบกำหนดชำระ"
                placeholder="คำนวณอัตโนมัติ"
                value={formData.due_date}
                onChange={(v) => updateField("due_date", v as string)}
                type="date"
                readOnly
              />
            </div>
          </div>

          {/* ข้อมูลพนักงานขายและการปล่อยรถ */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลพนักงานขายและการปล่อยรถ
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <LookupInput
                label="รหัสพนักงานขาย"
                placeholder="เลือกพนักงานขาย..."
                value={formData.salesperson_id}
                displayValue={getSalespersonDisplay(formData.salesperson_id)}
                onChange={(value) => updateField("salesperson_id", value)}
                onSelect={(item) => {
                  const salesperson = item as SalespersonLookupItem;
                  updateField("salesperson_id", salesperson.salesperson_id);
                  updateField("salesperson_name", salesperson.salesperson_name);
                }}
                lookupColumns={[
                  { key: "salesperson_id", label: "รหัสพนักงาน", width: "30%" },
                  {
                    key: "salesperson_name",
                    label: "ชื่อพนักงาน",
                    width: "70%",
                  },
                ]}
                lookupData={
                  salespersonLookupData as unknown as Record<string, unknown>[]
                }
                lookupTitle="เลือกพนักงานขาย"
              />

              <LookupInput
                label="ค่านายหน้าขาย"
                placeholder="เลือกค่านายหน้า..."
                value={formData.sales_commission ? String(formData.sales_commission) : ""}
                displayValue={
                  formData.sales_commission
                    ? getCommissionDisplay(Number(formData.sales_commission))
                    : ""
                }
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField("sales_commission", Number.isNaN(parsed) ? "" : parsed);
                }}
                onSelect={(item) =>
                  updateField("sales_commission", (item as CommissionLookupItem).commission_rate)
                }
                lookupColumns={[
                  { key: "commission_id", label: "ID", width: "20%" },
                  { key: "commission_name", label: "ชื่ออัตรา", width: "50%" },
                  { key: "commission_rate", label: "จำนวนเงิน", width: "30%" },
                ]}
                lookupData={
                  commissionLookupData as unknown as Record<string, unknown>[]
                }
                lookupTitle="เลือกค่านายหน้าขาย"
              />

              <div className="lg:col-span-1">
                <FormInput
                  label="เลขที่ใบปล่อยรถ"
                  placeholder="เช่น VR001"
                  value={formData.vehicle_release_no}
                  onChange={(v) =>
                    updateField("vehicle_release_no", v as string)
                  }
                />
              </div>

              <div className="lg:col-span-1">
                <FormInput
                  label="วันที่ปล่อยรถ"
                  placeholder="วัน/เดือน/ปี"
                  value={formData.vehicle_release_date}
                  onChange={(v) =>
                    updateField("vehicle_release_date", v as string)
                  }
                  type="date"
                />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <IsActive
              value={formData.is_active}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      <DashboardMainTable<WholesaleCostAdjustmentItem>
        title="แก้ไขต้นทุนขายส่ง"
        subtitle="จัดการข้อมูลการแก้ไขต้นทุนขายส่ง"
        icon={FaHandshake}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchBar
              value={searchTerm ?? ""}
              onChange={setSearchTerm}
              placeholder="ค้นหา เลขที่อนุมัติ, เลขที่สัญญา, รหัสลูกค้า..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: 10,
          onPageChange: (page) => pagination.setCurrentPage(page),
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default WholesaleCostAdjustment;
