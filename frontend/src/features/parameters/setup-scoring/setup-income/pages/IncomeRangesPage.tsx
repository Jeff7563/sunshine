import { useEffect, useMemo, useState } from "react";
import { TbX, TbCurrencyBaht } from "react-icons/tb";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import { DashboardMainTable } from '@/components';
import { filterItems } from "../../../shared/utils/filterUtils";
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useCtmIncomeRange } from "@/regionAPI/ctm/ctm_income_range";
import type { CtmIncomeRangeRecord, CtmIncomeRangeUpsertPayload } from "@/regionAPI/ctm/ctm_income_range/types";
import type { ColumnDefinition  } from '@/components';
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { trackChanges, createAuditEntry } from '@/features/parameters/shared/utils/auditLogger';

const defaultFormData: CtmIncomeRangeUpsertPayload = {
  code: "",
  name: "",
  min_income: 0,
  max_income: 0,
  score: 0,
  is_active: true,
};

const IncomeRangesPage = () => {
  const { account } = useAuth();
  const { data, loading, error, createItem, updateItem, deleteItem } = useCtmIncomeRange();
  const [items, setItems] = useState<CtmIncomeRangeRecord[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CtmIncomeRangeUpsertPayload>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["code", "name"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<CtmIncomeRangeRecord>[] = [
    {
      header: "ลำดับ",
      key: "id",
      width: "10%",
      render: (_item, index) => index + 1,
    },
    {
      header: "รหัสกลุ่มรายได้",
      key: "code",
      width: "15%",
      render: (item) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-100 text-primary-700">
          {item.code}
        </span>
      ),
    },
    {
      header: "คำอธิบายกลุ่มรายได้",
      key: "name",
      width: "25%",
    },
    {
      header: "รายได้ตั้งแต่ (บาท)",
      key: "min_income",
      width: "20%",
      align: "right",
      render: (item) => formatNumber(item.min_income ?? 0),
    },
    {
      header: "ถึงรายได้ (บาท)",
      key: "max_income",
      width: "20%",
      align: "right",
      render: (item) => formatNumber(item.max_income ?? 0),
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
      header: "อัพเดตล่าสุด",
      align: "center",
      width: "15%",
      render: (item) => item.updated_at ? new Date(item.updated_at).toLocaleString('th-TH') : '-',
    },
    {
      header: "ผู้แก้ไข",
      align: "center",
      width: "15%",
      render: (item) => item.updated_by || '-',
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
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
      // Two ranges overlap when: from <= item.max_income AND to >= item.min_income
      return from <= (item.max_income ?? 0) && to >= (item.min_income ?? 0);
    });
  };


  const validateForm = (): boolean => {
    const from = Number(formData.min_income);
    const to = Number(formData.max_income);
    const score = Number(formData.score);

    if (!formData.code.toString().trim() || !formData.name.toString().trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสและคำอธิบายกลุ่มรายได้");
      return false;
    }

    if (
      formData.min_income === undefined ||
      formData.max_income === undefined ||
      formData.score === undefined
    ) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกข้อมูลให้ครบถ้วน");
      return false;
    }

    if (from < 0 || to < 0) {
      Alert.warning("ข้อมูลไม่ถูกต้อง", "รายได้ต้องไม่ติดลบ");
      return false;
    }

    if (from >= to) {
      Alert.warning("ข้อมูลไม่ถูกต้อง", "รายได้ตั้งแต่ต้องน้อยกว่าถึงรายได้");
      return false;
    }

    if (score < 0) {
      Alert.warning("ข้อมูลไม่ถูกต้อง", "คะแนนต้องไม่ติดลบ");
      return false;
    }

    if (checkOverlap(from, to, editingId ?? undefined)) {
      Alert.warning(
        "ช่วงรายได้ซ้อนทับ",
        "ช่วงรายได้ที่ระบุซ้อนทับกับช่วงที่มีอยู่เดิม กรุณาตรวจสอบรายได้ตั้งแต่และถึงรายได้อีกครั้ง",
      );
      return false;
    }

    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    const payload = {
      ...formData,
      company_os_id: account?.company_os_id ?? null,
    };

    try {
      if (editingId !== null) {
        await updateItem(editingId, payload);
        const originalItem = items.find((i) => i.id === editingId);
        if (originalItem) {
          const changes = trackChanges(originalItem, payload, ['code', 'name', 'score', 'is_active', 'remark', 'min_income', 'max_income']);
          if (changes.length > 0) {
            createAuditEntry({
              action_type: 'UPDATE',
              module_name: 'SETUP_INCOME_RANGE',
              ref_no: payload.code,
              performed_by: account?.acc_fname ? `${account.acc_fname} ${account.acc_lname || ''}`.trim() : account?.acc_user || 'System User',
              changes,
            });
          }
        }
      } else {
        await createItem(payload);
        createAuditEntry({
          action_type: 'CREATE',
          module_name: 'SETUP_INCOME_RANGE',
          ref_no: payload.code,
          performed_by: account?.acc_fname ? `${account.acc_fname} ${account.acc_lname || ''}`.trim() : account?.acc_user || 'System User',
          changes: trackChanges({}, payload, ['code', 'name', 'score', 'is_active', 'remark', 'min_income', 'max_income']),
        });
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลช่วงรายได้ถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลช่วงรายได้ถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving income range:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถบันทึกข้อมูลช่วงรายได้ได้",
      );
    }
  };

  const handleEdit = (item: CtmIncomeRangeRecord) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      min_income: item.min_income ?? 0,
      max_income: item.max_income ?? 0,
      score: item.score ?? 0,
      is_active: item.is_active ?? true,
      remark: item.remark,
      min_age: item.min_age,
      max_age: item.max_age,
    });
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );
    if (!result.isConfirmed) return;

    try {
      await deleteItem(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลช่วงรายได้ถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting income range:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลช่วงรายได้ได้",
      );
    }
  };

  const formatNumber = (value: number) =>
    value.toLocaleString("th-TH", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="แฟ้มช่วงรายได้และคะแนน"
        subtitle="จัดการข้อมูลช่วงรายได้และคะแนนสำหรับการประเมินในระบบ"
        icon={TbCurrencyBaht}
      />

      <FormSection
        id="form-section"
        title={
          editingId !== null
            ? "แก้ไขข้อมูลช่วงรายได้"
            : "เพิ่มข้อมูลช่วงรายได้ใหม่"
        }
        icon={TbCurrencyBaht}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="รหัสกลุ่มรายได้"
            placeholder="ระบุรหัสกลุ่มรายได้"
            type="text"
            value={formData.code}
            onChange={(value) =>
              setFormData({ ...formData, code: String(value) })
            }
            required
          />
          <FormInput
            label="คำอธิบายกลุ่มรายได้"
            placeholder="ระบุคำอธิบาย"
            type="text"
            value={formData.name}
            onChange={(value) =>
              setFormData({ ...formData, name: String(value) })
            }
            required
          />
          <FormInput
            label="รายได้ตั้งแต่ (บาท)"
            placeholder="ระบุรายได้เริ่มต้น"
            type="number"
            value={formData.min_income === 0 ? '' : formData.min_income}
            onChange={(value) =>
              setFormData({ ...formData, min_income: value === '' ? 0 : Number(value) })
            }
            required
          />
          <FormInput
            label="ถึงรายได้ (บาท)"
            placeholder="ระบุรายได้สิ้นสุด"
            type="number"
            value={formData.max_income === 0 ? '' : formData.max_income}
            onChange={(value) =>
              setFormData({ ...formData, max_income: value === '' ? 0 : Number(value) })
            }
            required
          />
          <FormInput
            label="คะแนน"
            placeholder="ระบุคะแนน"
            type="number"
            value={formData.score === 0 ? '' : formData.score}
            onChange={(value) =>
              setFormData({ ...formData, score: value === '' ? 0 : Number(value) })
            }
            required
          />
          <div className="flex items-center h-full mt-6 md:mt-0">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
              onChange={(v) => setFormData({ ...formData, is_active: v })}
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
        title="รายการช่วงรายได้และคะแนน"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={filteredItems}
        loading={loading}
        error={error}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสกลุ่มรายได้..."
            />
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มช่วงรายได้ใหม่" />
            )}
          </>
        }
      />
    </div>
  );
};

export default IncomeRangesPage;
