import { useEffect, useMemo, useState, useRef } from "react";
import { TbEdit, TbX, TbTrash, TbPlus, TbBox } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import LookupInput from "../../../../../components/LookupInput";
import type { LookupColumn } from "../../../../../components/LookupModal";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { filterItems } from "../../../shared/utils/filterUtils";
import { useOtherWork } from "../hooks/useOtherWork";
import { otherWorkApi } from "../services/otherWorkApi";
import type { OtherWorkFormData, OtherWorkItem, OptionChoice } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import {
  MOCK_BRANCHES as BRANCH_LOOKUP_DATA,
  MOCK_PAYMENT_TYPES as PAYMENT_LOOKUP_DATA,
} from "@/mocks";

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

const defaultFormData: OtherWorkFormData = {
  branch_id: 0,
  branch_code: "",
  branch_name: "",
  product_code: "",
  product_name: "",
  uom: "",
  frt_rate: null,
  cost_per_unit: null,
  selling_price_per_unit: null,
  payment_code: "",
  payment_name: "",
  option: "Y",
  remark: "",
  is_active: true,
};

const OtherWorkPage = () => {
  const { data, loading } = useOtherWork();
  const [items, setItems] = useState<OtherWorkItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<OtherWorkFormData>(defaultFormData);
  const [searchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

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

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: [
          "branch_name",
          "product_code",
          "product_name",
          "payment_name",
        ],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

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
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              item.option === "Y"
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
      width: "5%",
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

  const validateForm = () => {
    if (
      !formData.branch_code.trim() ||
      !formData.product_code.trim() ||
      !formData.payment_code.trim()
    ) {
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกสาขา รหัสสินค้า และรหัสการชำระเงิน",
      );
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      if (editingId !== null) {
        const updated = await otherWorkApi.update(editingId, formData);
        setItems((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item)),
        );
      } else {
        const created = await otherWorkApi.create(formData);
        setItems((prev) => [...prev, created]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving other work item:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: OtherWorkItem) => {
    setEditingId(item.id);
    setFormData({
      branch_id: item.branch_id,
      branch_code: item.branch_code,
      branch_name: item.branch_name,
      product_code: item.product_code,
      product_name: item.product_name,
      uom: item.uom,
      frt_rate: item.frt_rate,
      cost_per_unit: item.cost_per_unit,
      selling_price_per_unit: item.selling_price_per_unit,
      payment_code: item.payment_code,
      payment_name: item.payment_name,
      option: item.option,
      remark: item.remark,
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleToggleActive = async (id: number, value: boolean) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const payload: OtherWorkFormData = {
      ...item,
      is_active: value,
    };

    try {
      const updated = await otherWorkApi.update(id, payload);
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
      await Alert.success("อัพเดตสถานะ", "สถานะถูกอัพเดตเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error toggling active:", err);
      await Alert.error(
        "อัพเดตสถานะไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถอัพเดตสถานะได้",
      );
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    try {
      await otherWorkApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting other work item:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลได้",
      );
    }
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
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="งานนอก + ของแถมอื่น ๆ"
        subtitle="จัดการข้อมูลงานนอกและของแถมอื่น ๆ"
        icon={TbBox}
      />

      {(showForm || editingId !== null) && (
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
                onChange={(value) =>
                  setFormData({ ...formData, branch_code: value })
                }
                onSelect={(item) => {
                  setFormData({
                    ...formData,
                    branch_id: Number(item.branch_id ?? 0),
                    branch_code: String(item.branch_code ?? ""),
                    branch_name: String(item.branch_name ?? ""),
                  });
                }}
                lookupColumns={branchLookupColumns}
                lookupData={BRANCH_LOOKUP_DATA}
                lookupTitle="เลือกสาขา"
                displayValue={getBranchDisplay(formData.branch_code, items)}
                required
              />
            </div>
            <FormInput
              label="รหัสสินค้า"
              placeholder="ระบุรหัสสินค้า"
              value={formData.product_code}
              onChange={(value) =>
                setFormData({ ...formData, product_code: String(value) })
              }
              required
            />
            <FormInput
              label="ชื่อสินค้า"
              placeholder="ระบุชื่อสินค้า"
              value={formData.product_name}
              onChange={(value) =>
                setFormData({ ...formData, product_name: String(value) })
              }
            />
            <FormInput
              label="หน่วยนับ (UOM)"
              placeholder="ระบุหน่วยนับ"
              value={formData.uom}
              onChange={(value) =>
                setFormData({ ...formData, uom: String(value) })
              }
            />
            <FormInput
              label="อัตรา FRT"
              placeholder="0.00"
              value={formData.frt_rate ?? ""}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  frt_rate: value === "" ? null : Number(value),
                })
              }
              type="number"
            />
            <FormInput
              label="ต้นทุนต่อหน่วย"
              placeholder="0.00"
              value={formData.cost_per_unit ?? ""}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  cost_per_unit: value === "" ? null : Number(value),
                })
              }
              type="number"
            />
            <FormInput
              label="ราคาขายต่อหน่วย"
              placeholder="0.00"
              value={formData.selling_price_per_unit ?? ""}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  selling_price_per_unit: value === "" ? null : Number(value),
                })
              }
              type="number"
            />
            <div>
              <LookupInput
                label="รหัสการชำระเงิน"
                placeholder="เลือกรหัสการชำระเงิน..."
                value={formData.payment_code}
                onChange={(value) =>
                  setFormData({ ...formData, payment_code: value })
                }
                onSelect={(item) => {
                  setFormData({
                    ...formData,
                    payment_code: String(item.code ?? ""),
                    payment_name: String(item.name ?? ""),
                  });
                }}
                lookupColumns={paymentLookupColumns}
                lookupData={PAYMENT_LOOKUP_DATA}
                lookupTitle="เลือกรหัสการชำระเงิน"
                displayValue={getPaymentDisplay(formData.payment_code, items)}
                required
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-sm font-semibold text-gray-600 mb-2">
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
                        setFormData({
                          ...formData,
                          option: e.target.value as "Y" | "A",
                        })
                      }
                      className="w-4 h-4 text-orange-500 border-gray-300 focus:ring-orange-500"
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
                onChange={(value) =>
                  setFormData({ ...formData, remark: String(value) })
                }
                type="textarea"
                rows={3}
              />
            </div>
            <div className="lg:col-span-3 flex items-center justify-end gap-3 mt-2">
              <IsActive
                value={Boolean(formData.is_active ?? true)}
                onChange={(v) => setFormData({ ...formData, is_active: v })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving
                ? "กำลังบันทึก..."
                : editingId !== null
                  ? "บันทึกการแก้ไข"
                  : "บันทึกข้อมูล"}
            </button>
            <button
              onClick={resetForm}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          </div>
        </FormSection>
      )}

      <DashboardMainTable
        title="รายการงานนอก/ของแถม"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={filteredItems}
        loading={loading}
        headerActions={headerActions}
      />
    </div>
  );
};

export default OtherWorkPage;
