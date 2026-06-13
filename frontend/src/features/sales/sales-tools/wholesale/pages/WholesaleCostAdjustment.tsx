import { useState } from "react";
import { FaHandshake, FaFileContract, FaMotorcycle } from "react-icons/fa6";
import { FaSearch } from "react-icons/fa";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { Button, LookupInput, SegmentedControl, SectionTitle } from '@/components';
import LookupModal from "@/components/forms/LookupModal";
import type { LookupColumn } from "@/components/forms/LookupModal";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import VehicleInvoiceTab from "../components/VehicleInvoiceTab";
import type {
  WholesaleCostAdjustmentItem,
  WholesaleCostAdjustmentFormData,
  ContractInquiryRecord,
  VehicleItem,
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

const getBranchDisplay = (branchId: number) => {
  if (!branchId) return "";
  return String(branchId);
};

const getVatDisplay = (vatRate: number) => {
  if (vatRate === undefined || vatRate === null) return "";
  return `${vatRate}%`;
};

const getCustomerDisplay = (customerId: string) => customerId;

const getSalespersonDisplay = (salespersonId: string) => salespersonId;

const getCommissionDisplay = (commissionRate: number | "") => {
  if (commissionRate === "" || commissionRate === 0) return "";
  return `${Number(commissionRate).toLocaleString()} บาท`;
};

const paymentMethodOptions = [
  { value: "cash", label: "เงินสด" },
  { value: "transfer", label: "โอนเงิน" },
  { value: "cheque", label: "เช็ค" },
];

const INQUIRY_COLUMNS: LookupColumn[] = [
  { key: "branch_name", label: "สาขา", width: "15%" },
  { key: "contract_number", label: "เลขที่สัญญา", width: "15%" },
  { key: "customer_id", label: "รหัสลูกค้า", width: "12%" },
  { key: "customer_first_name", label: "ชื่อ", width: "12%" },
  { key: "customer_last_name", label: "สกุล", width: "12%" },
  { key: "license_plate", label: "ทะเบียน", width: "12%" },
  { key: "chassis_number", label: "เลขตัวถัง", width: "22%" },
];

const INQUIRY_DATA: ContractInquiryRecord[] = [];

const WholesaleCostAdjustment = () => {
  const [activeTab, setActiveTab] = useState<"contract" | "vehicle">(
    "contract",
  );
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [contractVehicles, setContractVehicles] = useState<
    VehicleItem[] | undefined
  >(undefined);

  const {
    editingId,
    setShowForm,
    formData,
    updateField,
    handleSubmit,
    handleEdit,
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
      };
    },
    toItem: (form, id) => ({
      id,
      branch_id: form.branch_id,
      branch_name: "",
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
      credit_term_days: form.credit_term_days
        ? Number(form.credit_term_days)
        : 0,
      due_date: form.due_date,
      salesperson_id: form.salesperson_id,
      salesperson_name: form.salesperson_name,
      sales_commission: form.sales_commission
        ? Number(form.sales_commission)
        : 0,
      vehicle_release_no: form.vehicle_release_no,
      vehicle_release_date: form.vehicle_release_date,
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

  const handleInquirySelect = (record: ContractInquiryRecord) => {
    const item: WholesaleCostAdjustmentItem = {
      id: record.id,
      branch_id: record.branch_id,
      branch_name: record.branch_name,
      contract_date: record.contract_date,
      approval_number: record.approval_number,
      contract_number: record.contract_number,
      customer_id: record.customer_id,
      customer_name: `${record.customer_first_name}${record.customer_last_name ? ` ${record.customer_last_name}` : ""}`,
      vat_type: record.vat_type,
      vat_rate: record.vat_rate,
      payment_method: record.payment_method,
      credit_term_days: record.credit_term_days,
      due_date: record.due_date,
      salesperson_id: record.salesperson_id,
      salesperson_name: record.salesperson_name,
      sales_commission: record.sales_commission,
      vehicle_release_no: record.vehicle_release_no,
      vehicle_release_date: record.vehicle_release_date,
    };
    handleEdit(item);
    setShowForm(true);
    setContractVehicles(record.vehicles);
    setActiveTab("contract");
    setInquiryOpen(false);
  };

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

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
      >
        {/* Tab Navigation */}
        <div className="flex items-center justify-between border-b border-gray-200 mb-6 -mt-2">
          <div className="flex">
            <button
              type="button"
              onClick={() => setActiveTab("contract")}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all -mb-px ${
                activeTab === "contract"
                  ? "text-primary-600 border-primary-500"
                  : "text-gray-400 border-transparent hover:text-gray-600"
              }`}
            >
              <FaFileContract size={16} />
              ข้อมูลสัญญา
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("vehicle")}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all -mb-px ${
                activeTab === "vehicle"
                  ? "text-primary-600 border-primary-500"
                  : "text-gray-400 border-transparent hover:text-gray-600"
              }`}
            >
              <FaMotorcycle size={16} />
              บันทึกเลขตัวถังและราคาขาย
            </button>
          </div>
          <Button
            type="button"
            onClick={() => setInquiryOpen(true)}
            className="w-auto h-auto mb-1"
          >
            <FaSearch size={16} />
            สอบถาม
          </Button>
        </div>

        {activeTab === "contract" && (
          <>
            <div className="mb-6 pb-4 border-b border-gray-200">
              <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
                ข้อมูลสัญญาและสาขา
              </SectionTitle>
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
                  lookupData={[]}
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
                    onChange={(v) =>
                      updateField("contract_number", v as string)
                    }
                    required
                  />
                </div>
              </div>
            </div>

            <div className="mb-6 pb-4 border-b border-gray-200">
              <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
                ข้อมูลลูกค้า
              </SectionTitle>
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
                  lookupData={[]}
                  lookupTitle="เลือกลูกค้า"
                  required
                />

                <div className="flex-grow">
                  <FormInput
                    label="ชื่อ"
                    placeholder="ชื่อลูกค้า"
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
                  />
                </div>
                <div className="flex-grow">
                  <FormInput
                    label="นามสกุล"
                    placeholder="นามสกุลลูกค้า"
                    value={formData.customer_last_name}
                    onChange={(v) => {
                      updateField("customer_last_name", v as string);
                      const fullName =
                        formData.customer_first_name +
                        ((v as string) ? ` ${v}` : "");
                      updateField("customer_name", fullName);
                    }}
                  />
                </div>
              </div>
            </div>

            {/* ข้อมูลภาษีและการชำระเงิน */}
            <div className="mb-6 pb-4 border-b border-gray-200">
              <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
                ข้อมูลภาษีและการชำระเงิน
              </SectionTitle>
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
                    updateField(
                      "vat_rate",
                      (item as VatLookupItem).vat_percentage,
                    )
                  }
                  lookupColumns={[
                    { key: "vat_id", label: "VAT ID", width: "30%" },
                    {
                      key: "vat_percentage",
                      label: "อัตราภาษี (%)",
                      width: "70%",
                    },
                  ]}
                  lookupData={[]}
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
              <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
                ข้อมูลพนักงานขายและการปล่อยรถ
              </SectionTitle>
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
                    updateField(
                      "salesperson_name",
                      salesperson.salesperson_name,
                    );
                  }}
                  lookupColumns={[
                    {
                      key: "salesperson_id",
                      label: "รหัสพนักงาน",
                      width: "30%",
                    },
                    {
                      key: "salesperson_name",
                      label: "ชื่อพนักงาน",
                      width: "70%",
                    },
                  ]}
                  lookupData={[]}
                  lookupTitle="เลือกพนักงานขาย"
                />

                <LookupInput
                  label="ค่านายหน้าขาย"
                  placeholder="เลือกค่านายหน้า..."
                  value={
                    formData.sales_commission
                      ? String(formData.sales_commission)
                      : ""
                  }
                  displayValue={
                    formData.sales_commission
                      ? getCommissionDisplay(Number(formData.sales_commission))
                      : ""
                  }
                  onChange={(value) => {
                    const parsed = Number(value);
                    updateField(
                      "sales_commission",
                      Number.isNaN(parsed) ? "" : parsed,
                    );
                  }}
                  onSelect={(item) =>
                    updateField(
                      "sales_commission",
                      (item as CommissionLookupItem).commission_rate,
                    )
                  }
                  lookupColumns={[
                    { key: "commission_id", label: "ID", width: "20%" },
                    {
                      key: "commission_name",
                      label: "ชื่ออัตรา",
                      width: "50%",
                    },
                    {
                      key: "commission_rate",
                      label: "จำนวนเงิน",
                      width: "30%",
                    },
                  ]}
                  lookupData={[]}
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

            <SetupFormActions
              editingId={editingId}
              onCancel={() => {
                resetForm();
                setContractVehicles(undefined);
              }}
              onSubmit={handleSubmit}
            />
          </>
        )}

        {/* Tab: Vehicle & Invoice */}
        {activeTab === "vehicle" && (
          <VehicleInvoiceTab
            vatRate={formData.vat_rate}
            vehicles={contractVehicles}
          />
        )}

        <LookupModal
          open={inquiryOpen}
          title="สอบถามข้อมูลสัญญาขายส่ง"
          columns={INQUIRY_COLUMNS}
          data={INQUIRY_DATA}
          onSelect={(row) => handleInquirySelect(row as ContractInquiryRecord)}
          onClose={() => setInquiryOpen(false)}
        />
      </FormSection>
    </div>
  );
};

export default WholesaleCostAdjustment;
