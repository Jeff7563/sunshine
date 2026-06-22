import { FaCar } from "react-icons/fa6";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import FormInput from "@/features/parameters/shared/components/FormInput";
import type { ColumnDefinition } from "@/components";
import { usePdProductTransmission } from "@/regionAPI/pd/pd_product_setup_segment/hook";
import { useState, useMemo, useEffect } from "react";
import { Alert } from "../../../../../utils/sweetalert";
import { filterItems } from "../../../shared/utils/filterUtils";

// ─── Types ─────────────────────────────────────────────────────────────

interface TransmissionFormData {
  code: string;
  name: string;
  is_active: boolean;
}

const INITIAL_FORM: TransmissionFormData = {
  code: "",
  name: "",
  is_active: true,
};

// ─── Component ──────────────────────────────────────────────────────────

interface TransmissionPageProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const TransmissionPage = ({ hideTable = false, hideForm = false }: TransmissionPageProps) => {
  const { data: brandRows = [], createBrand } = usePdProductBrand();
  const { data: modelRows = [], createModel } = usePdProductModel();

  const [isSubmittingModal, setIsSubmittingModal] = useState(false);

  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [brandForm, setBrandForm] = useState<PdProductBrandUpsertPayload>({
    name: "",
    product_type_id: null,
    remark: "",
    is_active: true,
  });

  const [isModelModalOpen, setIsModelModalOpen] = useState(false);
  const [modelForm, setModelForm] = useState<PdProductModelUpsertPayload>({
    model_name: "",
    brand_id: 0,
    remark: "",
    is_active: true,
  });

  // 1. First, initialize the CRUD hook
  const {
    data: items,
    loading,
    error,
    createTransmission,
    updateTransmission,
    deleteTransmission,
  } = usePdProductTransmission();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<TransmissionFormData>(INITIAL_FORM);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["code", "name"],
      }),
    [items, searchTerm]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const pagedItems = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, currentPage]);

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (!formData.code.trim() || !formData.name.trim()) {
      await Alert.error("กรุณากรอกข้อมูล", "รหัสและชื่อระบบเกียร์จำเป็นต้องกรอก");
      return;
    }
    try {
      if (editingId !== null) {
        await updateTransmission(editingId, {
          code: formData.code.trim(),
          name: formData.name.trim(),
          is_active: formData.is_active,
        });
        await Alert.success("อัพเดตสำเร็จ", "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createTransmission({
          code: formData.code.trim(),
          name: formData.name.trim(),
          is_active: formData.is_active,
        });
        await Alert.success("บันทึกสำเร็จ", "ข้อมูลถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      await Alert.error("บันทึกไม่สำเร็จ", err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
    }
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      is_active: item.is_active ?? true,
    });
    document.getElementById("form-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?");
    if (!result.isConfirmed) return;
    try {
      await deleteTransmission(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      await Alert.error("ลบไม่สำเร็จ", err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    }
  };

  const columns: ColumnDefinition<any>[] = [
    {
      header: "รหัสระบบเกียร์",
      key: "code",
      width: "20%",
    },
    {
      header: "ชื่อระบบเกียร์",
      key: "name",
      width: "50%",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "15%",
      render: (item) => (
        <span className={item.is_active !== false ? "text-green-600" : "text-red-600"}>
          {item.is_active !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "80px",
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

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ตั้งค่าระบบเกียร์/ออโต้"
        subtitle="Setup Transmission - จัดการข้อมูลระบบเกียร์"
        icon={FaCar}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูลระบบเกียร์" : "เพิ่มข้อมูลระบบเกียร์ใหม่"}
        >
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded mb-4">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="รหัสระบบเกียร์"
              placeholder="เช่น MT, AT, CVT"
              value={formData.code}
              onChange={(v) => setFormData({ ...formData, code: String(v) })}
              required
            />
            <FormInput
              label="ชื่อระบบเกียร์"
              placeholder="เช่น เกียร์ธรรมดา, ออโต้, CVT"
              value={formData.name}
              onChange={(v) => setFormData({ ...formData, name: String(v) })}
              required
            />
            <div className="mt-4">
              <IsActive
                value={formData.is_active}
                onChange={(v) => setFormData({ ...formData, is_active: v })}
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
      )}

      {!hideTable && (
        <DashboardMainTable
          title="รายการระบบเกียร์/ออโต้"
          subtitle={`${filteredItems.length} รายการ`}
          icon={FaCar}
          columns={columns}
          data={pagedItems}
          loading={loading}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหารหัส, ชื่อระบบเกียร์..."
              />
              {editingId !== null && (
                <SetupAddButton onClick={resetForm} label="เพิ่มระบบเกียร์ใหม่" />
              )}
            </>
          }
          pagination={{
            currentPage,
            totalItems: filteredItems.length,
            pageSize: PAGE_SIZE,
            onPageChange: setCurrentPage,
            onPageSizeChange: () => {},
            pageSizeOptions: [10, 20, 50],
          }}
        />
      )}

      {isBrandModalOpen && (
        <ModalFrame
          title="เพิ่มยี่ห้อรถใหม่"
          maxWidth="md"
          onClose={() => setIsBrandModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อยี่ห้อ"
              placeholder="กรอกชื่อยี่ห้อ"
              value={brandForm.name}
              onChange={(v) => setBrandForm((prev) => ({ ...prev, name: v as string }))}
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={brandForm.remark || ""}
              onChange={(v) => setBrandForm((prev) => ({ ...prev, remark: v as string }))}
            />
            <IsActive
              value={brandForm.is_active ?? true}
              onChange={(v) => setBrandForm((prev) => ({ ...prev, is_active: v }))}
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsBrandModalOpen(false)}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleBrandSubmit}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}

      {isModelModalOpen && (
        <ModalFrame
          title="เพิ่มรุ่นรถใหม่"
          maxWidth="md"
          onClose={() => setIsModelModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อรุ่นรถ"
              placeholder="กรอกชื่อรุ่นรถ"
              value={modelForm.model_name}
              onChange={(v) => setModelForm((prev) => ({ ...prev, model_name: v as string }))}
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={modelForm.remark || ""}
              onChange={(v) => setModelForm((prev) => ({ ...prev, remark: v as string }))}
            />
            <IsActive
              value={modelForm.is_active ?? true}
              onChange={(v) => setModelForm((prev) => ({ ...prev, is_active: v }))}
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsModelModalOpen(false)}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleModelSubmit}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default TransmissionPage;
