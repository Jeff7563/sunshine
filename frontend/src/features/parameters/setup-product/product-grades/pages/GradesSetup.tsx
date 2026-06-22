import { FaLayerGroup, FaEye } from "react-icons/fa6";
import { useState, useMemo } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from '@/components';
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { usePdProductGrade } from "@/regionAPI/pd/pd_product_grade/hook";
import type { PdProductGradeRecord, PdProductGradeUpsertPayload } from "@/regionAPI/pd/pd_product_grade/types";

import type { ColumnDefinition  } from '@/components';
import { Alert } from "@/utils/sweetalert";
import { usePagination } from "@/shared";
import ModalFrame from "@/components/ui/Modal/ModalFrame";

interface GradeFormData {
  grade_name: string; 
  grade_description: string;
  is_active: boolean;
}

interface GradeItem {
  id: number;
  grade_id: number;
  grade_name: string;
  grade_description?: string;
  is_active?: boolean;
}

const INITIAL_GRADE_FORM: GradeFormData = {
  grade_name: "", 
  grade_description: "",
  is_active: true,
};

// map backend response -> UI format
const mapToGradeItem = (item: PdProductGradeRecord): GradeItem => ({
  id: item.id,
  grade_id: item.id,
  grade_name: item.name,
  grade_description: item.remark,
  is_active: item.is_active,
});

// map UI form -> backend payload
const mapToApiPayload = (form: GradeFormData): PdProductGradeUpsertPayload => ({
  name: form.grade_name,
  remark: form.grade_description || undefined,
  is_active: form.is_active,
});

interface GradesSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const GradesSetup = ({ hideTable = false, hideForm = false }: GradesSetupProps) => {
  const {
    data: apiData,
    loading,
    error,
    createGrade,
    updateGrade,
    deleteGrade,
  } = usePdProductGrade();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<GradeFormData>(INITIAL_GRADE_FORM);
  const [detailItem, setDetailItem] = useState<GradeItem | null>(null);

  const items = useMemo(() => apiData.map(mapToGradeItem), [apiData]);

  const searchFields: (keyof GradeItem)[] = ["grade_id", "grade_name", "grade_description"];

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
  };

  const handleEdit = (item: GradeItem) => {
    setEditingId(item.id);
    setFormData({
      grade_name: item.grade_name,
      grade_description: item.grade_description ?? "",
      is_active: item.is_active !== false,
    });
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
      width: "160px",
      render: (item) => (
        <div className="flex gap-2 justify-center">
            <button 
                onClick={() => setDetailItem(item)}
                className="p-2 text-slate-500 hover:text-blue-600 transition-colors"
                title="ดูรายละเอียด"
            >
                <FaEye />
            </button>
            <ActionButtons
                onEdit={() => handleEdit(item)}
                onDelete={() => handleDelete(item.id)}
            />
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <SetupPageHeader
          title="เกรดสินค้า"
          subtitle="จัดการข้อมูลเกรดสินค้า"
          icon={FaLayerGroup}
        />
        <div className="text-center py-8 text-gray-500">กำลังโหลดข้อมูล...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <SetupPageHeader
          title="เกรดสินค้า"
          subtitle="จัดการข้อมูลเกรดสินค้า"
          icon={FaLayerGroup}
        />
        <div className="text-center py-8 text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="เกรดสินค้า"
        subtitle="จัดการข้อมูลเกรดสินค้า"
        icon={FaLayerGroup}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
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
                value={formData.is_active ?? true}
                onChange={(v) => updateField("is_active", v)}
              />
            </div>
          </div>

          <NotifySave
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
           formData={formData}/>
        </FormSection>
      )}

      {!hideTable && (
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
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มเกรดสินค้าใหม่"
                />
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
      )}
      
      {detailItem && (
        <ModalFrame 
            title="รายละเอียดเกรดสินค้า" 
            onClose={() => setDetailItem(null)}
            subtitle={`รหัส: ${detailItem.grade_id}`}
        >
            <div className="space-y-4">
                <div>
                    <label className="text-sm text-slate-500">ชื่อเกรด</label>
                    <p className="font-medium text-slate-900">{detailItem.grade_name}</p>
                </div>

                <div>
                    <label className="text-sm text-slate-500">รายละเอียด</label>
                    <p className="text-slate-900">{detailItem.grade_description || '-'}</p>
                </div>
                <div>
                    <label className="text-sm text-slate-500">สถานะ</label>
                    <p className={detailItem.is_active !== false ? "text-green-600" : "text-red-600"}>
                        {detailItem.is_active !== false ? "ใช้งาน" : "ไม่ใช้งาน"}
                    </p>
                </div>
            </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default GradesSetup;
