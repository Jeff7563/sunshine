import { useState, useMemo, useRef, useEffect } from "react";
import { TbPlus, TbX, TbUser } from "react-icons/tb";
import { FaUser } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import { filterItems } from "../../../shared/utils/filterUtils";
import { INITIAL_NAME_PREFIX_FORM } from "@/mocks";
import type { NamePrefix, NamePrefixFormData } from "../types";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import ActionButtons from "../../../shared/components/ActionButtons";
import { namePrefixApi } from "../services/namePrefixApi";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const NamePrefixSetup = () => {
  const [items, setItems] = useState<NamePrefix[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<NamePrefixFormData>(
    INITIAL_NAME_PREFIX_FORM as any,
  );
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const data = await namePrefixApi.getAll();
      setItems(data);
    } catch (error) {
      await Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถดึงข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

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
    setCurrentPage(1);
  }, [searchTerm]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  const columns: ColumnDefinition<NamePrefix>[] = [
    {
      header: "รหัสคำนำหน้า",
      key: "code",
      width: "20%",
    },
    {
      header: "คำนำหน้าชื่อ",
      key: "name",
      width: "50%",
    },
    {
      header: "สถานะ",
      key: "is_active",
      width: "15%",
      render: (item: NamePrefix) => (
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
      width: "15%",
      render: (item: NamePrefix) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const handleSubmit = async () => {
    if (!formData.code || !formData.name) {
      await Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกข้อมูลที่จำเป็นทั้งหมด",
      );
      return;
    }

    try {
      if (editingId) {
        await namePrefixApi.update(editingId, formData);
        await Alert.success("อัพเดตสำเร็จ", "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await namePrefixApi.create(formData);
        await Alert.success("บันทึกสำเร็จ", "ข้อมูลถูกบันทึกเรียบร้อยแล้ว");
      }
      await fetchItems();
      resetForm();
    } catch (error) {
      await Alert.error(
        "เกิดข้อผิดพลาด",
        editingId ? "ไม่สามารถอัพเดตข้อมูลได้" : "ไม่สามารถบันทึกข้อมูลได้",
      );
    }
  };

  const handleEdit = (item: NamePrefix) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      remark: item.remark ?? "",
      is_active: item.is_active,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );
    if (!result.isConfirmed) return;
    try {
      await namePrefixApi.delete(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
      await fetchItems();
    } catch (error) {
      await Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบข้อมูลได้");
    }
  };

  const resetForm = () => {
    setFormData(INITIAL_NAME_PREFIX_FORM as any);
    setEditingId(null);
    setShowForm(false);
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
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัส, คำนำหน้าชื่อ..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="คำนำหน้าชื่อ"
        subtitle="Setup Name Prefixes - จัดการข้อมูลคำนำหน้าชื่อ"
        icon={TbUser}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId ? "แก้ไขคำนำหน้าชื่อ" : "เพิ่มคำนำหน้าชื่อใหม่"}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="รหัสคำนำหน้า"
              placeholder="เช่น 01, 02"
              value={formData.code}
              onChange={(value) =>
                setFormData({ ...formData, code: String(value) })
              }
              required
            />
            <FormInput
              label="คำนำหน้าชื่อ"
              placeholder="ระบุคำนำหน้าชื่อ"
              value={formData.name}
              onChange={(value) =>
                setFormData({ ...formData, name: String(value) })
              }
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="หมายเหตุ (ถ้ามี)"
              value={formData.remark ?? ""}
              onChange={(value) =>
                setFormData({ ...formData, remark: String(value) })
              }
            />
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
            >
              {editingId ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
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
      )}

      <DashboardMainTable
        title="รายการคำนำหน้าชื่อ"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaUser}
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

export default NamePrefixSetup;
