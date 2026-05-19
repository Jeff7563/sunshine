import { useState, useMemo, useRef, useEffect } from "react";
import { TbPlus, TbStar, TbX } from "react-icons/tb";
import { FaStar } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import { filterItems } from "../../../shared/utils/filterUtils";
import type { CustomerGrade, CustomerGradeFormData } from "../types";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import ActionButtons from "../../../shared/components/ActionButtons";
import { customerGradeApi } from "../services/customerGradeApi";
import IsActive from "@/features/parameters/shared/components/IsActive";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const defaultFormData: CustomerGradeFormData = {
  code: "",
  name: "",
  allow_credit: true,
  remark: "",
  is_active: true,
};

const CustomerGradeSetup = () => {
  const [items, setItems] = useState<CustomerGrade[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<CustomerGradeFormData>(defaultFormData);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const data = await customerGradeApi.getAll();
      setItems(data);
    } catch {
      await Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถดึงข้อมูลเกรดลูกค้าได้");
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
        searchFields: ["code", "name", "remark"],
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

  const columns: ColumnDefinition<CustomerGrade>[] = [
    {
      header: "รหัสเกรด",
      key: "code",
      width: "15%",
    },
    {
      header: "ชื่อเกรด",
      key: "name",
      width: "30%",
    },
    {
      header: "ปล่อยสินเชื่อ",
      align: "center",
      width: "15%",
      render: (item: CustomerGrade) => (
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
            item.allow_credit
              ? "bg-emerald-50 text-emerald-600 border-emerald-200"
              : "bg-gray-100 text-gray-500 border-gray-200"
          }`}
        >
          {item.allow_credit ? "ใช่" : "ไม่"}
        </span>
      ),
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      width: "20%",
      render: (item: CustomerGrade) => item.remark || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item: CustomerGrade) => (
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
      render: (item: CustomerGrade) => (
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
        "กรุณากรอกรหัสเกรดและชื่อเกรดให้ครบถ้วน",
      );
      return;
    }

    try {
      if (editingId) {
        await customerGradeApi.update(editingId, formData);
        await Alert.success("อัพเดตสำเร็จ", "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await customerGradeApi.create(formData);
        await Alert.success("บันทึกสำเร็จ", "ข้อมูลถูกบันทึกเรียบร้อยแล้ว");
      }
      await fetchItems();
      resetForm();
    } catch {
      await Alert.error(
        "เกิดข้อผิดพลาด",
        editingId ? "ไม่สามารถอัพเดตข้อมูลได้" : "ไม่สามารถบันทึกข้อมูลได้",
      );
    }
  };

  const handleEdit = (item: CustomerGrade) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      allow_credit: item.allow_credit,
      remark: item.remark,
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
      await customerGradeApi.delete(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
      await fetchItems();
    } catch {
      await Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบข้อมูลได้");
    }
  };

  const resetForm = () => {
    setFormData(defaultFormData);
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
          placeholder="ค้นหารหัสเกรด, ชื่อเกรด..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="เกรดลูกค้า"
        subtitle="Setup Customer Grades - จัดการข้อมูลเกรดลูกค้า"
        icon={TbStar}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId ? "แก้ไขเกรดลูกค้า" : "เพิ่มเกรดลูกค้าใหม่"}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="รหัสเกรด"
              placeholder="ระบุรหัสเกรด เช่น A, B, C"
              value={formData.code}
              onChange={(value) =>
                setFormData({ ...formData, code: String(value) })
              }
              required
            />
            <div className="lg:col-span-2">
              <FormInput
                label="ชื่อเกรด"
                placeholder="ระบุชื่อเกรดลูกค้า"
                value={formData.name}
                onChange={(value) =>
                  setFormData({ ...formData, name: String(value) })
                }
                required
              />
            </div>

            {/* allow_credit radio */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="allow_credit"
                    checked={formData.allow_credit}
                    onChange={() =>
                      setFormData({ ...formData, allow_credit: true })
                    }
                    className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                  />
                  <span className="text-sm text-gray-700">
                    ควรปล่อยสินเชื่อ
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="allow_credit"
                    checked={!formData.allow_credit}
                    onChange={() =>
                      setFormData({ ...formData, allow_credit: false })
                    }
                    className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                  />
                  <span className="text-sm text-gray-700">
                    ไม่ควรปล่อยสินเชื่อ
                  </span>
                </label>
              </div>
            </div>

            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ"
                type="textarea"
                placeholder="ระบุหมายเหตุ (ถ้ามี)"
                value={formData.remark}
                onChange={(value) =>
                  setFormData({ ...formData, remark: String(value) })
                }
              />
            </div>
            <div className="space-y-1.5">
              <IsActive
                value={formData.is_active}
                onChange={(value) =>
                  setFormData({ ...formData, is_active: value })
                }
              />
            </div>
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
        title="รายการเกรดลูกค้า"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaStar}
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

export default CustomerGradeSetup;
