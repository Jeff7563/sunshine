import { useState, useMemo, useRef, useEffect } from "react";
import { TbX, TbStar } from "react-icons/tb";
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
import { useCtmGrade } from "@/regionAPI";
import AddDataButton from "@/features/parameters/shared/components/AddDataButton";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const INITIAL_CUSTOMER_GRADE_FORM: CustomerGradeFormData = {
  code: "",
  name: "",
  allow_credit: false,
  remark: "",
  is_active: true,
};

const CustomerGradeSetup = () => {
  const { data, loading, createGrade, updateGrade, deleteGrade } =
    useCtmGrade();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CustomerGradeFormData>(
    INITIAL_CUSTOMER_GRADE_FORM,
  );
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const items = useMemo<CustomerGrade[]>(
    () =>
      data.map((item) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        allow_credit: item.allow_credit,
        remark: item.remark ?? "",
        is_active: item.is_active ?? true,
      })),
    [data],
  );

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
      header: "เกรด",
      key: "code",
      width: "25%",
    },
    {
      header: "รายละเอียดเกรดลูกค้า",
      key: "name",
      width: "35%",
    },
    {
      header: "อนุญาตให้วงเงินสินเชื่อ",
      align: "center",
      width: "15%",
      render: (item: CustomerGrade) => (
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${item.allow_credit ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "bg-gray-100 text-gray-500 border-gray-200"}`}
        >
          {item.allow_credit ? "อนุญาต" : "ไม่อนุญาต"}
        </span>
      ),
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      width: "15%",
      render: (item: CustomerGrade) => item.remark || "-",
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
        "กรุณากรอกข้อมูลเกรดและรายละเอียดให้ครบถ้วน",
      );
      return;
    }

    try {
      const payload = {
        code: formData.code,
        name: formData.name,
        allow_credit: formData.allow_credit,
        remark: formData.remark,
        is_active: true,
      };

      if (editingId) {
        await updateGrade(editingId, payload);
        await Alert.success("บันทึกสำเร็จ", "แก้ไขเกรดลูกค้าเรียบร้อยแล้ว");
      } else {
        await createGrade(payload);
        await Alert.success("บันทึกสำเร็จ", "เพิ่มเกรดลูกค้าเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      console.error(err);
      await Alert.error("ข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    }
  };

  const handleEdit = (item: CustomerGrade) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      allow_credit: item.allow_credit,
      remark: item.remark || "",
      is_active: item.is_active,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณต้องการลบเกรดลูกค้านี้หรือไม่?",
      "การดำเนินการนี้ไม่สามารถย้อนกลับได้",
    );
    if (!result.isConfirmed) return;
    try {
      await deleteGrade(id);
      await Alert.success("ลบสำเร็จ", "ลบข้อมูลเกรดลูกค้าเรียบร้อยแล้ว");
    } catch (err) {
      console.error(err);
      await Alert.error("ข้อผิดพลาด", "ไม่สามารถลบข้อมูลได้");
    }
  };

  const resetForm = () => {
    setFormData(INITIAL_CUSTOMER_GRADE_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัสเกรด, รายละเอียด..."
        />
      </div>
      {!showForm && editingId === null && (
        <AddDataButton onClick={() => setShowForm(true)} />
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="เกรดลูกค้า"
        subtitle="จัดการเกรดลูกค้า"
        icon={TbStar}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId ? "แก้ไขข้อมูลเกรดลูกค้า" : "เพิ่มข้อมูลเกรดลูกค้า"}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="ระดับเกรด"
              placeholder="เช่น A, B, C, D"
              value={formData.code}
              onChange={(value) =>
                setFormData({ ...formData, code: String(value) })
              }
              required
            />
            <div className="lg:col-span-2">
              <FormInput
                label="รายละเอียดเกรด"
                placeholder="รายละเอียดเกณฑ์การจัดเกรดลูกค้า"
                value={formData.name}
                onChange={(value) =>
                  setFormData({ ...formData, name: String(value) })
                }
                required
              />
            </div>
            <div className="lg:col-span-3 space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">
                อนุญาตวงเงินเครดิต
              </label>
              <div className="flex items-center gap-8">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="allow_credit"
                    checked={formData.allow_credit}
                    onChange={() =>
                      setFormData({ ...formData, allow_credit: true })
                    }
                    className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                  />
                  <span className="text-sm text-gray-700">อนุญาต</span>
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
                  <span className="text-sm text-gray-700">ไม่อนุญาต</span>
                </label>
              </div>
            </div>

            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ"
                placeholder="หมายเหตุเพิ่มเติม (ถ้ามี)"
                value={formData.remark ?? ""}
                onChange={(value) =>
                  setFormData({ ...formData, remark: String(value) })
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
