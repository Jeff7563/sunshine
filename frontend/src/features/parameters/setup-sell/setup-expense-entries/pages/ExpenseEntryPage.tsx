import { useEffect, useMemo, useRef, useState } from "react";
import { TbEdit, TbTrash, TbPlus, TbX, TbReportMoney } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { filterItems } from "../../../shared/utils/filterUtils";
import { useExpenseEntry } from "../hooks/useExpenseEntry";
import { expenseEntryApi } from "../services/expenseEntryApi";
import type {
  ExpenseEntryItem,
  ExpenseEntryFormData,
  ExpenseEntryFormState,
} from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const defaultFormData: ExpenseEntryFormState = {
  expense_code: "",
  percent_from: "",
  percent_to: "",
  score: "",
  is_active: true,
};

const ExpenseEntryPage = () => {
  const { data, loading } = useExpenseEntry();
  const [items, setItems] = useState<ExpenseEntryItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<ExpenseEntryFormState>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["expense_code"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<ExpenseEntryItem>[] = [
    {
      header: "ลำดับ",
      key: "id",
      width: "8%",
      render: (_item, index) => index + 1,
    },
    {
      header: "รหัสค่าใช้จ่าย",
      key: "expense_code",
      width: "20%",
      render: (item) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">
          {item.expense_code}
        </span>
      ),
    },
    {
      header: "ช่วงเปอร์เซ็นต์ (เริ่ม %)",
      key: "percent_from",
      width: "18%",
      align: "right",
      render: (item) =>
        `${item.percent_from.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`,
    },
    {
      header: "ช่วงเปอร์เซ็นต์ (สิ้นสุด %)",
      key: "percent_to",
      width: "18%",
      align: "right",
      render: (item) =>
        `${item.percent_to.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`,
    },
    {
      header: "คะแนน",
      key: "score",
      align: "center",
      width: "10%",
      render: (item) => (
        <span className="inline-flex items-center justify-center w-12 h-7 rounded-lg bg-blue-50 text-blue-700 font-bold text-sm">
          {item.score}
        </span>
      ),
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
      width: "16%",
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

  const checkOverlap = (
    from: number,
    to: number,
    excludeId?: number,
  ): boolean => {
    return items.some((item) => {
      if (excludeId !== undefined && item.id === excludeId) return false;
      // Two ranges overlap when: from <= item.percent_to AND to >= item.percent_from
      return from <= item.percent_to && to >= item.percent_from;
    });
  };

  const toApiPayload = (): ExpenseEntryFormData => ({
    expense_code: formData.expense_code,
    percent_from: Number(formData.percent_from),
    percent_to: Number(formData.percent_to),
    score: Number(formData.score),
    is_active: formData.is_active,
  });

  const validateForm = (): boolean => {
    const from = Number(formData.percent_from);
    const to = Number(formData.percent_to);
    const score = Number(formData.score);

    if (!formData.expense_code.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสค่าใช้จ่าย");
      return false;
    }

    if (
      formData.percent_from === "" ||
      formData.percent_to === "" ||
      formData.score === ""
    ) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกข้อมูลให้ครบถ้วน");
      return false;
    }

    if (from < 0 || to < 0) {
      Alert.warning("ข้อมูลไม่ถูกต้อง", "เปอร์เซ็นต์ต้องไม่ติดลบ");
      return false;
    }

    if (from >= to) {
      Alert.warning(
        "ข้อมูลไม่ถูกต้อง",
        "เปอร์เซ็นต์เริ่มต้นต้องน้อยกว่าเปอร์เซ็นต์สิ้นสุด",
      );
      return false;
    }

    if (score < 0) {
      Alert.warning("ข้อมูลไม่ถูกต้อง", "คะแนนต้องไม่ติดลบ");
      return false;
    }

    if (checkOverlap(from, to, editingId ?? undefined)) {
      Alert.warning(
        "ช่วงเปอร์เซ็นต์ซ้อนทับ",
        "ช่วงเปอร์เซ็นต์ที่ระบุซ้อนทับกับช่วงที่มีอยู่เดิม กรุณาตรวจสอบช่วงเปอร์เซ็นต์เริ่มต้นและสิ้นสุดอีกครั้ง",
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
      const payload = toApiPayload();
      if (editingId !== null) {
        const updated = await expenseEntryApi.update(editingId, payload);
        setItems((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item)),
        );
      } else {
        const created = await expenseEntryApi.create(payload);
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
      console.error("Error saving expense entry:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: ExpenseEntryItem) => {
    setEditingId(item.id);
    setFormData({
      expense_code: item.expense_code,
      percent_from: item.percent_from,
      percent_to: item.percent_to,
      score: item.score,
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleToggleActive = async (id: number, value: boolean) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const payload: ExpenseEntryFormData = {
      expense_code: item.expense_code,
      percent_from: item.percent_from,
      percent_to: item.percent_to,
      score: item.score,
      is_active: value,
    };

    try {
      const updated = await expenseEntryApi.update(id, payload);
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
      await expenseEntryApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting expense entry:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลได้",
      );
    }
  };

  const headerActions = (
    <>
      <SearchFilter
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="ค้นหารหัสค่าใช้จ่าย..."
      />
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
        title="สัดส่วนค่าใช้จ่ายต่อรายได้"
        subtitle="จัดการข้อมูลสัดส่วนค่าใช้จ่ายต่อรายได้และคะแนนสำหรับการประเมิน"
        icon={TbReportMoney}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={
            editingId !== null
              ? "แก้ไขข้อมูลสัดส่วนค่าใช้จ่ายต่อรายได้"
              : "เพิ่มข้อมูลสัดส่วนค่าใช้จ่ายต่อรายได้ใหม่"
          }
          icon={TbReportMoney}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <FormInput
              label="รหัสค่าใช้จ่าย"
              placeholder="ระบุรหัสค่าใช้จ่าย"
              value={formData.expense_code}
              onChange={(value) =>
                setFormData({ ...formData, expense_code: String(value) })
              }
              required
            />
            <FormInput
              label="ช่วงเปอร์เซ็นต์ (เริ่ม %)"
              type="number"
              placeholder="0.00"
              value={formData.percent_from}
              onChange={(value) =>
                setFormData({ ...formData, percent_from: value })
              }
              required
            />
            <FormInput
              label="ช่วงเปอร์เซ็นต์ (สิ้นสุด %)"
              type="number"
              placeholder="0.00"
              value={formData.percent_to}
              onChange={(value) =>
                setFormData({ ...formData, percent_to: value })
              }
              required
            />
            <FormInput
              label="คะแนน"
              type="number"
              placeholder="0"
              value={formData.score}
              onChange={(value) => setFormData({ ...formData, score: value })}
              required
            />
            <div className="flex items-center">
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
        title="รายการสัดส่วนค่าใช้จ่ายต่อรายได้"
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

export default ExpenseEntryPage;
