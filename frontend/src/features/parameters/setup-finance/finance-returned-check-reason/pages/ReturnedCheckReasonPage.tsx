import { useEffect, useMemo, useState, useRef } from "react";
import { TbX } from "react-icons/tb";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import { FaReceipt } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import { LookupInput } from '@/components';


import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import { DashboardMainTable } from '@/components';
import { filterItems } from "../../../shared/utils/filterUtils";
import type {
  ReturnedCheckReasonFormData,
  ReturnedCheckReason,
} from "../types";
import type { ColumnDefinition  } from '@/components';
import { MOCK_RETURNED_CHECK_REASONS as RETURNED_CHECK_REASON_MOCKS } from "@/mocks";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";

const RETURNED_CHECK_REASON_LOOKUP_DATA: any[] = [];

const defaultFormData: ReturnedCheckReasonFormData = {
  returned_check_code: "",
  description: "",
  remarks: "",
  is_active: true,
};

// Returned Check Reason lookup columns for LookupModal
const returnedCheckReasonLookupColumns: { key: string; label: string; width?: string }[] = [
  { key: "returned_check_code", label: "รหัสการคืนเช็ค" },
  { key: "description", label: "คำนิยาม" },
];

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const ReturnedCheckReasonPage = () => {
  const [items, setItems] = useState<ReturnedCheckReason[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<ReturnedCheckReasonFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["returned_check_code", "description"],
      }),
    [items, searchTerm],
  );

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Calculate paginated data
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      // Use mock data and map id to returned_check_reason_id
      const mappedData = RETURNED_CHECK_REASON_MOCKS.map((item: any) => ({
        ...item,
        returned_check_reason_id: item.id,
      }));
      setItems(mappedData);
    } catch (err) {
      console.error("Error fetching returned check reasons:", err);
      await Alert.error(
        "ไม่สามารถโหลดข้อมูลได้",
        err instanceof Error
          ? err.message
          : "ไม่สามารถดึงข้อมูลรหัสการคืนเช็คได้",
      );
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDefinition<ReturnedCheckReason>[] = [
    {
      header: "รหัสการคืนเช็ค",
      key: "returned_check_code",
      width: "20%",
      render: (item) => (
        <span className="font-medium text-gray-900">
          {item.returned_check_code}
        </span>
      ),
    },
    {
      header: "คำนิยาม",
      key: "description",
      width: "35%",
      render: (item) => (
        <span className="text-sm text-gray-700">{item.description || "-"}</span>
      ),
    },
    {
      header: "หมายเหตุ",
      key: "remarks",
      width: "25%",
      render: (item) => (
        <span className="text-sm text-gray-500">{item.remarks || "-"}</span>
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
      width: "10%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const validateForm = () => {
    if (!formData.returned_check_code.trim() || !formData.description.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสการคืนเช็คและคำนิยาม");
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

    setIsSaving(true);
    try {
      if (editingId !== null) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? {
                  ...item,
                  returned_check_code: formData.returned_check_code,
                  description: formData.description,
                  remarks: formData.remarks,
                  is_active: formData.is_active,
                }
              : item,
          ),
        );
      } else {
        // Create new item
        const newId = Math.max(...items.map((i) => i.id), 0) + 1;
        const newItem: ReturnedCheckReason = {
          returned_check_reason_id: newId,
          id: newId,
          returned_check_code: formData.returned_check_code,
          description: formData.description,
          remarks: formData.remarks,
          is_active: formData.is_active,
        };
        setItems((prev) => [...prev, newItem]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving returned check reason:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถบันทึกข้อมูลรหัสการคืนเช็คได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: ReturnedCheckReason) => {
    setEditingId(item.id);
    setFormData({
      returned_check_code: item.returned_check_code,
      description: item.description,
      remarks: item.remarks ?? "",
      is_active: item.is_active ?? true,
    });
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    try {
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting returned check reason:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถลบข้อมูลรหัสการคืนเช็คได้",
      );
    }
  };

  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัสการคืนเช็ค, คำนิยาม..."
        />
      </div>

      {editingId !== null && (
        <SetupAddButton onClick={resetForm} label="เพิ่มรหัสการคืนเช็คใหม่" />
      )}
    </>
  );

  const getReturnedCheckReasonDisplayValue = (
    code: string | null | undefined,
  ) => {
    if (!code) return "";

    const data =
      RETURNED_CHECK_REASON_LOOKUP_DATA as unknown as ReturnedCheckReason[];
    const reason = data.find(
      (item) => String(item.returned_check_code) === String(code),
    );

    return reason ? `${reason.returned_check_code} ` : code;
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รหัสการคืนเช็ค"
        subtitle="จัดการข้อมูลเหตุผลการคืนเช็ค"
        icon={FaReceipt}
      />

      <FormSection
        ref={formSectionRef}
        title={
          editingId !== null
            ? "แก้ไขรหัสการคืนเช็ค"
            : "เพิ่มรหัสการคืนเช็คใหม่"
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Returned Check Code with Lookup */}
          <LookupInput
            label="รหัสการคืนเช็ค"
            placeholder="เช่น BNC01, INSIG..."
            value={formData.returned_check_code}
            onChange={(value) =>
              setFormData({ ...formData, returned_check_code: value })
            }
            displayValue={getReturnedCheckReasonDisplayValue(
              formData.returned_check_code,
            )}
            onSelect={(item) => {
              setFormData({
                ...formData,
                returned_check_code: String(
                  (item as unknown as ReturnedCheckReason)
                    .returned_check_code ?? "",
                ),
                description: String(
                  (item as unknown as ReturnedCheckReason).description ?? "",
                ),
              });
            }}
            lookupColumns={returnedCheckReasonLookupColumns}
            lookupData={
              (RETURNED_CHECK_REASON_LOOKUP_DATA as unknown as Record<
                string,
                unknown
              >[]).filter((item: any) => item.is_active !== false)
            }
            lookupTitle="ค้นหารหัสการคืนเช็ค"
            required
          />

          {/* Description */}
          <FormInput
            label="คำนิยาม"
            placeholder="เช่น เช็คเงินไม่พอ, เซ็นเต็ม..."
            value={formData.description}
            onChange={(value) =>
              setFormData({ ...formData, description: String(value) })
            }
            required
          />

          {/* Remarks - Text Area */}
          <div className="md:col-span-2">
            <FormInput
              label="หมายเหตุ"
              placeholder="รายละเอียดเพิ่มเติม..."
              type="textarea"
              rows={4}
              value={formData.remarks || ""}
              onChange={(value) =>
                setFormData({ ...formData, remarks: String(value) })
              }
            />
          </div>

          {/* Active Status */}
          <div className="flex items-center">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
              onChange={(v) => setFormData({ ...formData, is_active: v })}
            />
          </div>
        </div>

        <SetupFormActions
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          isSubmitting={isSaving}
         formData={formData}/>
      </FormSection>

      <DashboardMainTable
        title="รายการรหัสการคืนเช็ค"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaReceipt}
        columns={columns}
        data={paginatedItems}
        loading={loading}
        headerActions={headerActions}
        pagination={{
          currentPage,
          totalItems: filteredItems.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
          pageSizeOptions: PAGE_SIZE_OPTIONS,
        }}
        />
    </div>
  );
};

export default ReturnedCheckReasonPage;
