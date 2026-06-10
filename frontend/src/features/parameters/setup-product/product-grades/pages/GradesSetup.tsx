import { FaLayerGroup } from "react-icons/fa6";
import { useState, useMemo } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from '@/components';
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import { usePdProductGrade } from "@/regionAPI/pd/pd_product_grade/hook";
import type { PdProductGradeRecord, PdProductGradeUpsertPayload } from "@/regionAPI/pd/pd_product_grade/types";
import SegmentedControl from "@/components/forms/SegmentedControl";
import type { ColumnDefinition  } from '@/components';
import { Alert } from "@/utils/sweetalert";
import { usePagination } from "@/shared";

// Local UI types
type ProductDirection = "inbound" | "outbound";

interface GradeFormData {
  grade_name: string; 
  grade_description: string;
  grade_direction: ProductDirection;
  is_active: boolean;
}

interface GradeItem {
  id: number;
  grade_id: number;
  grade_name: string;
  grade_description?: string;
  grade_direction: ProductDirection;
  is_active?: boolean;
}

const DIRECTION_OPTIONS = [
  { label: "สินค้าขาเข้า", value: "inbound" as ProductDirection },
  { label: "สินค้าขาออก", value: "outbound" as ProductDirection },
];


const INITIAL_GRADE_FORM: GradeFormData = {
  grade_name: "", 
  grade_description: "",
  grade_direction: "inbound",
  is_active: true,
};

// map backend response -> UI format
const mapToGradeItem = (item: PdProductGradeRecord): GradeItem => ({
  id: item.id,
  grade_id: item.id,
  grade_name: item.name,
  grade_description: item.remark,
  grade_direction: item.grade_direction || "inbound",
  is_active: item.is_active,
});

// map UI form -> backend payload
const mapToApiPayload = (form: GradeFormData): PdProductGradeUpsertPayload => ({
  name: form.grade_name,
  remark: form.grade_description || undefined,
  grade_direction: form.grade_direction,
  is_active: form.is_active,
});

const GradesSetup = () => {
  const {
    data: apiData,
    createGrade,
    updateGrade,
    deleteGrade,
  } = usePdProductGrade();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<GradeFormData>(INITIAL_GRADE_FORM);

  const items = useMemo(() => apiData.map(mapToGradeItem), [apiData]);

  const searchFields: (keyof GradeItem)[] = ["grade_id", "grade_name", "grade_description", "grade_direction"];

  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    const term = searchTerm.toLowerCase();
    return items.filter((item: GradeItem) =>
      searchFields.some((field) => {
        const value = item[field];
        return typeof value === "string" && value.toLowerCase().includes(term);
      }),
    );
  }, [items, searchTerm, searchFields]);

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  const updateField = <K extends keyof GradeFormData>(
    key: K,
    value: GradeFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setFormData(INITIAL_GRADE_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (item: GradeItem) => {
    setEditingId(item.id);
    setFormData({
      grade_name: item.grade_name,
      grade_description: item.grade_description ?? "",
      grade_direction: item.grade_direction,
      is_active: item.is_active !== false,
    });
    setShowForm(true);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async () => {
    if (!formData.grade_name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาระบุชื่อเกรด");
      return;
    }

    try {
      const payload = mapToApiPayload(formData);
      if (editingId !== null) {
        await updateGrade(editingId, payload);
        Alert.success("อัพเดตสำเร็จ", "เกรดสินค้าถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createGrade(payload);
        Alert.success("บันทึกสำเร็จ", "เกรดสินค้าถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      Alert.error(
        "เกิดข้อผิดพลาด",
        editingId !== null
          ? "ไม่สามารถอัพเดตเกรดสินค้าได้"
          : "ไม่สามารถบันทึกเกรดสินค้าได้",
      );
    }
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete(
      "คุณต้องการลบข้อมูลนี้หรือไม่?",
      "ยืนยันการลบ",
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteGrade(id);
          Alert.success("ลบสำเร็จ", "เกรดสินค้าถูกลบเรียบร้อยแล้ว");
        } catch (error) {
          Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบเกรดสินค้าได้");
        }
      }
    });
  };

  const columns: ColumnDefinition<GradeItem>[] = [
    {
      header: "Grade ID",
      key: "grade_id",
      width: "25%",
    },
    {
      header: "ทิศทาง",
      key: "grade_direction",
      align: "center",
      width: "120px",
      render: (item) => (
        <span
          className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
            item.grade_direction === "inbound"
              ? "bg-blue-50 text-blue-600 border border-blue-200"
              : "bg-orange-50 text-orange-600 border border-orange-200"
          }`}
        >
          {item.grade_direction === "inbound" ? "สินค้าขาเข้า" : "สินค้าขาออก"}
        </span>
      ),
    },
    {
      header: "ชื่อเกรด",
      key: "grade_name",
    },
    {
      header: "รายละเอียด",
      key: "grade_description",
      render: (item) => item.grade_description || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "150px",
      render: (item) => (
        <span
          className={
            item.is_active !== false
              ? "text-green-600"
              : "text-red-600"
          }
        >
          {item.is_active !== false ? "ใช้งาน" : "ไม่ใช้งาน"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "120px",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="เกรดสินค้า"
        subtitle="จัดการข้อมูลเกรดสินค้า"
        icon={FaLayerGroup}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="mb-6 w-[500px]">
              <SegmentedControl
                label="ทิศทางสินค้า"
                options={DIRECTION_OPTIONS}
                value={formData.grade_direction}
                onChange={(v) => updateField("grade_direction", v as ProductDirection)}
              />
            </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <div>
              <FormInput
                label="ชื่อเกรด"
                placeholder="เช่น A"
                required
                value={formData.grade_name}
                onChange={(v) => updateField("grade_name", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="รายละเอียด / หมายเหตุ"
                placeholder="ใส่ข้อมูลเพิ่มเติมเกี่ยวกับเกรดสินค้า..."
                value={formData.grade_description}
                onChange={(v) => updateField("grade_description", v as string)}
              />
            </div>

            <div className="flex items-center h-11 ">
              <IsActive
                value={formData.is_active}
                onChange={(v) => updateField("is_active", v)}
              />
            </div>
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      <DashboardMainTable<GradeItem>
        title="รายการข้อมูลเกรดสินค้าทั้งหมด"
        subtitle="เกรดสินค้า"
        icon={FaLayerGroup}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาชื่อเกรด, รายละเอียด..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
          </>
        }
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

export default GradesSetup;
