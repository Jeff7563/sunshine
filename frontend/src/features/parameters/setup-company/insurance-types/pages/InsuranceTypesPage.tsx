import { FaPencil, FaEye } from "react-icons/fa6";
import { useEffect, useState, useMemo } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { DashboardMainTable } from "@/components";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { Alert } from "../../../../../utils/sweetalert";
import { usePagination } from "../../../../../shared";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

export interface PdInsuranceTypeRecord {
  id: number;
  type_code: string;
  type_name: string;
  remark?: string;
  is_active?: boolean;
}

export interface PdInsuranceTypeUpsertPayload {
  type_code: string;
  type_name: string;
  remark?: string;
  is_active?: boolean;
}

const INITIAL_FORM: PdInsuranceTypeUpsertPayload = {
  type_code: "",
  type_name: "",
  remark: "",
  is_active: true,
};

// Mock data initialization
const INITIAL_MOCK_DATA: PdInsuranceTypeRecord[] = [
  { id: 1, type_code: 'IN001', type_name: 'ประกันภัยชั้น 1', remark: 'คุ้มครองครอบคลุมที่สุด', is_active: true },
  { id: 2, type_code: 'IN002', type_name: 'ประกันภัยชั้น 2+', remark: 'คุ้มครองรถชนรถ', is_active: true },
  { id: 3, type_code: 'IN003', type_name: 'ประกันภัยชั้น 3+', remark: 'ซ่อมเขา ซ่อมเรา (กรณีชนยานพาหนะทางบก)', is_active: true },
  { id: 4, type_code: 'IN004', type_name: 'ประกันภัยชั้น 3', remark: 'ซ่อมเขา ไม่ซ่อมเรา', is_active: true },
];

const InsuranceTypesPage = () => {
  const [items, setItems] = useState<PdInsuranceTypeRecord[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<PdInsuranceTypeUpsertPayload>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [detailItem, setDetailItem] = useState<PdInsuranceTypeRecord | null>(null);
  const [nextId, setNextId] = useState(5);

  const searchFields: (keyof PdInsuranceTypeRecord)[] = [
    "type_code",
    "type_name",
    "remark",
  ];

  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    const term = searchTerm.toLowerCase();
    return items.filter((item) =>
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

  const loadItems = async () => {
    setLoading(true);
    try {
      // Simulate network request
      await new Promise(resolve => setTimeout(resolve, 300));
      setItems(INITIAL_MOCK_DATA);
    } catch (error) {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถโหลดข้อมูลประเภทประกันภัยได้");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const updateField = <K extends keyof PdInsuranceTypeUpsertPayload>(
    key: K,
    value: PdInsuranceTypeUpsertPayload[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setEditingId(null);
  };

  const handleEdit = (item: PdInsuranceTypeRecord) => {
    setEditingId(item.id);
    setFormData({
      type_code: item.type_code,
      type_name: item.type_name,
      remark: item.remark ?? "",
      is_active: item.is_active ?? true,
    });
  };

  const handleSubmit = async () => {
    if (!formData.type_code) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสประเภท");
      return;
    }
    if (!formData.type_name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อประเภท");
      return;
    }

    setLoading(true);
    try {
      // Simulate network request
      await new Promise(resolve => setTimeout(resolve, 400));
      
      if (editingId !== null) {
        setItems(prev => prev.map(item => 
          item.id === editingId ? { ...item, ...formData } : item
        ));
        Alert.success("อัพเดตสำเร็จ", "ประเภทประกันภัยถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        const newItem: PdInsuranceTypeRecord = {
          id: nextId,
          type_code: formData.type_code,
          type_name: formData.type_name,
          remark: formData.remark,
          is_active: formData.is_active ?? true,
        };
        setItems(prev => [...prev, newItem]);
        setNextId(prev => prev + 1);
        Alert.success("บันทึกสำเร็จ", "ประเภทประกันภัยถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (error) {
      Alert.error(
        "เกิดข้อผิดพลาด",
        editingId !== null
          ? "ไม่สามารถอัพเดตประเภทประกันภัยได้"
          : "ไม่สามารถบันทึกประเภทประกันภัยได้",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบประเภทประกันภัยนี้?", "ยืนยันการลบ").then(
      async (result) => {
        if (result.isConfirmed) {
          setLoading(true);
          try {
            // Simulate network request
            await new Promise(resolve => setTimeout(resolve, 400));
            setItems(prev => prev.filter(item => item.id !== id));
            Alert.success("ลบสำเร็จ", "ประเภทประกันภัยถูกลบเรียบร้อยแล้ว");
          } catch (error) {
            Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบประเภทประกันภัยได้");
          } finally {
            setLoading(false);
          }
        }
      },
    );
  };

  const columns: ColumnDefinition<PdInsuranceTypeRecord>[] = [
    {
      header: "รหัสประเภท",
      key: "type_code",
    },
    {
      header: "ชื่อประเภท",
      key: "type_name",
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      render: (item) => item.remark || "-",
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

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประเภทประกันภัย"
        subtitle="จัดการข้อมูลประเภทประกันภัย"
        icon={FaPencil}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขประเภทประกันภัย" : "เพิ่มประเภทประกันภัยใหม่"}
        icon={FaPencil}
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
          <FormInput
            label="รหัสประเภท"
            placeholder="เช่น IN001"
            value={formData.type_code || ""}
            onChange={(v) => updateField("type_code", v as string)}
            required
          />
          <FormInput
            label="ชื่อประเภท"
            placeholder="ระบุชื่อประเภทประกันภัย..."
            value={formData.type_name || ""}
            onChange={(v) => updateField("type_name", v as string)}
            required
          />
          <div>
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={formData.remark || ""}
              onChange={(v) => updateField("remark", v as string)}
            />
          </div>
          <div>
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
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable<PdInsuranceTypeRecord>
        title="รายการประเภทประกันภัย"
        subtitle="ประเภทประกันภัยทั้งหมด"
        icon={FaPencil}
        columns={columns}
        data={pagination.pagedItems as PdInsuranceTypeRecord[]}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อประเภท..."
            />
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มประเภทประกันภัยใหม่" />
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

      {detailItem && (
        <ModalFrame
          title="รายละเอียดข้อมูลประเภทประกันภัย"
          onClose={() => setDetailItem(null)}
          subtitle={`รหัส: ${detailItem.type_code}`}
        >
          <div className="space-y-4">
            <div>
              <label className="text-sm text-slate-500">ชื่อประเภท</label>
              <p className="font-medium text-slate-900">
                {detailItem.type_name}
              </p>
            </div>
            <div>
              <label className="text-sm text-slate-500">หมายเหตุ</label>
              <p className="text-slate-900">{detailItem.remark || "-"}</p>
            </div>
            <div>
              <label className="text-sm text-slate-500">สถานะ</label>
              <p
                className={
                  detailItem.is_active !== false
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                {detailItem.is_active !== false ? "เปิด" : "ปิด"}
              </p>
            </div>
          </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default InsuranceTypesPage;
