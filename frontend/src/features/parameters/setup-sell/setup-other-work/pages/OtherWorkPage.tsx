import { useRef } from "react";
import { TbX, TbBox } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { LookupInput } from '@/components';
import type { LookupColumn } from '@/components/forms/LookupModal';

import FormInput from '@/components/setup/FormInput';
import IsActive from '@/components/setup/IsActive';
import SetupPageHeader from '@/components/setup/SetupPageHeader';
import FormSection from '@/components/setup/FormSection';
import { DashboardMainTable } from '@/components';
import type { OtherWorkItem, OptionChoice } from '@/regionAPI/sl/sl_other_work/uiTypes';
import type { ColumnDefinition } from '@/components';
import ActionButtons from '@/components/setup/ActionButtons';
import { useOtherWorkPage } from '@/regionAPI/sl/sl_other_work/useOtherWorkPage';

const BRANCH_LOOKUP_DATA: Record<string, unknown>[] = [];
const PAYMENT_LOOKUP_DATA: Record<string, unknown>[] = [];

type BranchLookupItem = {
  branch_id?: string;
  branch_code?: string;
  branch_name?: string;
  is_active?: boolean;
};

type PaymentLookupItem = {
  code?: string;
  name?: string;
  is_active?: boolean;
};

const OPTION_CHOICES: OptionChoice[] = [
  { value: "Y", label: "Y", description: "ของแถม" },
  { value: "A", label: "A", description: "จำหน่ายแทนลูกค้า" },
];

const getBranchDisplay = (code: string, items: OtherWorkItem[]): string => {
  if (!code) return "";
  const selected = items.find((item) => item.branch_code === code);
  if (!selected) return code;
  return `${selected.branch_code} - ${selected.branch_name}`;
};

const getPaymentDisplay = (code: string, items: OtherWorkItem[]): string => {
  if (!code) return "";
  const selected = items.find((item) => item.payment_code === code);
  if (!selected) return code;
  return `${selected.payment_code} - ${selected.payment_name}`;
};

const OtherWorkPage = () => {
  const formSectionRef = useRef<HTMLDivElement>(null);

  const {
    editingId,
    formData,
    setFormData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
    items,
  } = useOtherWorkPage();

  const branchLookupColumns: LookupColumn[] = [
    { key: "branch_code", label: "รหัสสาขา" },
    { key: "branch_name", label: "ชื่อสาขา" },
    { key: "province", label: "จังหวัด" },
  ];

  const paymentLookupColumns: LookupColumn[] = [
    { key: "code", label: "รหัสการชำระเงิน" },
    { key: "name", label: "ชื่อการชำระเงิน" },
    { key: "description", label: "คำอธิบาย" },
  ];

  const handleEditWithScroll = (item: OtherWorkItem) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const columns: ColumnDefinition<OtherWorkItem>[] = [
    {
      header: "สาขา",
      key: "branch_name",
      width: "12%",
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">{item.branch_code}</div>
          <div className="text-xs text-gray-500">{item.branch_name}</div>
        </div>
      ),
    },
    {
      header: "สินค้า",
      key: "product_name",
      width: "15%",
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">{item.product_code}</div>
          <div className="text-xs text-gray-500">{item.product_name}</div>
        </div>
      ),
    },
    {
      header: "UOM",
      key: "uom",
      width: "8%",
      align: "center",
    },
    {
      header: "อัตรา FRT ",
      key: "frt_rate",
      width: "10%",
      align: "right",
      render: (item) => (
        <span className="text-sm text-gray-600">
          {item.frt_rate != null ? item.frt_rate.toLocaleString() : "-"}
        </span>
      ),
    },
    {
      header: "ต้นทุน/หน่วย",
      key: "cost_per_unit",
      width: "12%",
      align: "right",
      render: (item) => (
        <span className="text-sm text-gray-600">
          {item.cost_per_unit != null
            ? item.cost_per_unit.toLocaleString()
            : "-"}
        </span>
      ),
    },
    {
      header: "ราคาขาย/หน่วย",
      key: "selling_price_per_unit",
      width: "12%",
      align: "right",
      render: (item) => (
        <span className="text-sm text-gray-600">
          {item.selling_price_per_unit != null
            ? item.selling_price_per_unit.toLocaleString()
            : "-"}
        </span>
      ),
    },
    {
      header: "การชำระเงิน",
      key: "payment_name",
      width: "12%",
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">{item.payment_code}</div>
          <div className="text-xs text-gray-500">{item.payment_name}</div>
        </div>
      ),
    },
    {
      header: "ตัวเลือก",
      key: "option",
      width: "10%",
      align: "center",
      render: (item) => {
        const option = OPTION_CHOICES.find((opt) => opt.value === item.option);
        return (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.option === "Y"
                ? "bg-green-100 text-green-800"
                : "bg-blue-100 text-blue-800"
              }`}
          >
            {option?.label}
          </span>
        );
      },
    },
    {
      header: "สถานะ",
      align: "center",
      width: "10%",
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
      width: "8%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEditWithScroll(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="งานนอก + ของแถมอื่น ๆ"
        subtitle="จัดการข้อมูลงานนอกและของแถมอื่น ๆ"
        icon={TbBox}
      />

      <FormSection
        ref={formSectionRef}
        title={
          editingId !== null
            ? "แก้ไขข้อมูลงานนอก/ของแถม"
            : "เพิ่มข้อมูลงานนอก/ของแถมใหม่"
        }
        icon={TbBox}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <LookupInput
              label="สาขา"
              placeholder="เลือกสาขา..."
              value={formData.branch_code}
              onChange={(value) => updateField("branch_code", value)}
              onSelect={(item: BranchLookupItem) => {
                setFormData({
                  ...formData,
                  branch_id: Number(item.branch_id ?? 0),
                  branch_code: String(item.branch_code ?? ""),
                  branch_name: String(item.branch_name ?? ""),
                });
              }}
              lookupColumns={branchLookupColumns}
              lookupData={BRANCH_LOOKUP_DATA.filter(
                (item) => (item as BranchLookupItem).is_active !== false,
              )}
              lookupTitle="เลือกสาขา"
              displayValue={getBranchDisplay(formData.branch_code, items)}
              required
            />
          </div>
          <FormInput
            label="รหัสสินค้า"
            placeholder="ระบุรหัสสินค้า"
            value={formData.product_code}
            onChange={(value) => updateField("product_code", String(value))}
            required
          />
          <FormInput
            label="ชื่อสินค้า"
            placeholder="ระบุชื่อสินค้า"
            value={formData.product_name}
            onChange={(value) => updateField("product_name", String(value))}
          />
          <FormInput
            label="หน่วยนับ (UOM)"
            placeholder="ระบุหน่วยนับ"
            value={formData.uom}
            onChange={(value) => updateField("uom", String(value))}
          />
          <FormInput
            label="อัตรา FRT"
            placeholder="0.00"
            value={formData.frt_rate ?? ""}
            onChange={(value) =>
              updateField("frt_rate", value === "" ? null : Number(value))
            }
            type="number"
          />
          <FormInput
            label="ต้นทุนต่อหน่วย"
            placeholder="0.00"
            value={formData.cost_per_unit ?? ""}
            onChange={(value) =>
              updateField("cost_per_unit", value === "" ? null : Number(value))
            }
            type="number"
          />
          <FormInput
            label="ราคาขายต่อหน่วย"
            placeholder="0.00"
            value={formData.selling_price_per_unit ?? ""}
            onChange={(value) =>
              updateField(
                "selling_price_per_unit",
                value === "" ? null : Number(value),
              )
            }
            type="number"
          />
          <div>
            <LookupInput
              label="รหัสการชำระเงิน"
              placeholder="เลือกรหัสการชำระเงิน..."
              value={formData.payment_code}
              onChange={(value) => updateField("payment_code", value)}
              onSelect={(item: PaymentLookupItem) => {
                setFormData({
                  ...formData,
                  payment_code: String(item.code ?? ""),
                  payment_name: String(item.name ?? ""),
                });
              }}
              lookupColumns={paymentLookupColumns}
              lookupData={PAYMENT_LOOKUP_DATA.filter(
                (item) => (item as PaymentLookupItem).is_active !== false,
              )}
              lookupTitle="เลือกรหัสการชำระเงิน"
              displayValue={getPaymentDisplay(formData.payment_code, items)}
              required
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-600 mb-2">
              ตัวเลือก
            </label>
            <div className="flex gap-6">
              {OPTION_CHOICES.map((choice) => (
                <label
                  key={choice.value}
                  className="flex items-center gap-2 cursor-pointer group"
                >
                  <input
                    type="radio"
                    name="option"
                    value={choice.value}
                    checked={formData.option === choice.value}
                    onChange={(e) =>
                      updateField("option", e.target.value as "Y" | "A")
                    }
                    className="w-4 h-4 text-primary-500 border-gray-300 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700 font-medium">
                    {choice.label}
                  </span>
                  <span className="text-xs text-gray-500">
                    ({choice.description})
                  </span>
                </label>
              ))}
            </div>
          </div>
          <div className="lg:col-span-3">
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุหมายเหตุ..."
              value={formData.remark}
              onChange={(value) => updateField("remark", String(value))}
              type="textarea"
              rows={3}
            />
          </div>
          <div className="lg:col-span-3 flex items-center justify-end gap-3 mt-2">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 bg-primary-500 text-primary-text px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            {editingId !== null ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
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

      <DashboardMainTable
        title="รายการงานนอก/ของแถม"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default OtherWorkPage;
