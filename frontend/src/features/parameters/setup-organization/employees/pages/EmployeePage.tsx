import { useEffect, useMemo, useState } from "react";
import { TbEdit, TbX, TbUsers, TbTrash, TbPlus } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import { filterItems } from "../../../shared/utils/filterUtils";
import { useEmployee } from "../hooks";
import { employeeApi } from "../services/employeeApi";
import type { EmployeeFormData, EmployeeResult } from "../types";
import IsActive from "../../../shared/components/IsActive";
import { formatDateDMY } from "../../../../../utils/format";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const ROLE_OPTIONS = [
  { value: 1, label: "Admin" },
  { value: 2, label: "Manager - เปลี่ยนสาขา" },
  { value: 3, label: "Staff" },
];

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const defaultFormData: EmployeeFormData = {
  joined_date: "",
  employee_code: "",
  first_name: "",
  last_name: "",
  nick_name: "",
  dept_id: "",
  branch_id: "",
  username: "",
  password: "",
  role_id: "",
  is_active: true,
  closed_date: "",
  remark: "",
};

const inputClassName =
  "w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all text-sm bg-white";

const EmployeePage = () => {
  const { data, loading, error } = useEmployee();
  const [items, setItems] = useState<EmployeeResult[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<EmployeeFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: [
          "employee_code",
          "first_name",
          "last_name",
          "nick_name",
          "username",
        ],
      }),
    [items, searchTerm],
  );

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  useEffect(() => {
    if (data && data.length > 0) {
      setItems(data);
    }
  }, [data]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const columns: ColumnDefinition<EmployeeResult & { id?: string }>[] = [
    {
      header: "รหัส",
      key: "employee_code",
      width: "10%",
    },
    {
      header: "ชื่อ-นามสกุล",
      key: "first_name",
      width: "18%",
      render: (item) => `${item.first_name} ${item.last_name}`,
    },
    {
      header: "ชื่อเล่น",
      key: "nick_name",
      width: "12%",
      render: (item) => item.nick_name || "-",
    },
    {
      header: "แผนก",
      key: "dept_id",
      width: "10%",
      render: (item) => item.dept_id || "-",
    },
    {
      header: "สาขา",
      key: "branch_id",
      width: "10%",
      render: (item) => item.branch_id || "-",
    },
    {
      header: "Username",
      key: "username",
      width: "12%",
    },
    {
      header: "วันที่เข้า",
      key: "joined_date",
      width: "12%",
      render: (item) => formatDateDMY(item.joined_date),
    },
    {
      header: "สถานะ",
      align: "center",
      key: "is_active",
      width: "8%",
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
      width: "8%",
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
              handleDelete(item.employee_code);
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

  const validateForm = () => {
    if (
      !formData.first_name.trim() ||
      !formData.last_name.trim() ||
      !formData.employee_code.trim()
    ) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสพนักงาน ชื่อ และนามสกุล");
      return false;
    }
    if (!formData.username.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอก Username");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingId !== null) {
        const updated = await employeeApi.update(editingId, formData);
        setItems((prev) =>
          prev.map((item) =>
            item.employee_code === editingId ? updated : item,
          ),
        );
      } else {
        const created = await employeeApi.create(formData);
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
      console.error("Error saving employee:", err);
      await Alert.error(
        "เกิดข้อผิดพลาด",
        err instanceof Error
          ? err.message
          : "ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง",
      );
    }
  };

  const handleEdit = (item: EmployeeResult) => {
    setEditingId(item.employee_code);
    setFormData({
      joined_date: item.joined_date,
      employee_code: item.employee_code,
      first_name: item.first_name,
      last_name: item.last_name,
      nick_name: item.nick_name,
      dept_id: item.dept_id,
      branch_id: item.branch_id,
      username: item.username,
      password: "",
      role_id: item.role_id,
      is_active: item.is_active,
      closed_date: item.closed_date,
      remark: item.remark,
    });
    setShowForm(true);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (employeeCode: string) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );
    if (!result.isConfirmed) return;

    try {
      await employeeApi.delete(employeeCode);
      setItems((prev) =>
        prev.filter((item) => item.employee_code !== employeeCode),
      );
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting employee:", err);
      await Alert.error(
        "เกิดข้อผิดพลาด",
        err instanceof Error
          ? err.message
          : "ไม่สามารถลบข้อมูลได้ กรุณาลองใหม่อีกครั้ง",
      );
    }
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const setField = <K extends keyof EmployeeFormData>(
    key: K,
    value: EmployeeFormData[K],
  ) => setFormData((prev) => ({ ...prev, [key]: value }));

  const headerActions = (
    <>
      <SearchFilter
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="ค้นหารหัส, ชื่อ, นามสกุล, Username..."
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
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <SetupPageHeader
        title="พนักงาน"
        subtitle="Setup Employees - จัดการข้อมูลพนักงาน"
        icon={TbUsers}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูลพนักงาน" : "เพิ่มพนักงานใหม่"}
          icon={TbUsers}
        >
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
              <div className="space-y-6">
                <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4">
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-800">
                      ข้อมูลพนักงาน
                    </h4>
                    <p className="text-xs text-gray-500">
                      ข้อมูลประจำตัวและหน่วยงานที่สังกัด
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-gray-700 leading-tight">
                        วันที่เพิ่มเข้าระบบ
                      </label>
                      <input
                        type="date"
                        value={formData.joined_date}
                        onChange={(e) =>
                          setField("joined_date", e.target.value)
                        }
                        className={inputClassName}
                      />
                      <p className="text-xs text-gray-500">
                        แสดงผล: {formatDateDMY(formData.joined_date)}
                      </p>
                    </div>

                    <FormInput
                      label="รหัสพนักงาน"
                      placeholder="ระบุรหัสพนักงาน"
                      value={formData.employee_code}
                      onChange={(v) => setField("employee_code", String(v))}
                      required
                    />

                    <FormInput
                      label="ชื่อเล่น"
                      placeholder="ระบุชื่อเล่น"
                      value={formData.nick_name}
                      onChange={(v) => setField("nick_name", String(v))}
                    />

                    <FormInput
                      label="ชื่อ"
                      placeholder="ระบุชื่อ"
                      value={formData.first_name}
                      onChange={(v) => setField("first_name", String(v))}
                      required
                    />

                    <FormInput
                      label="นามสกุล"
                      placeholder="ระบุนามสกุล"
                      value={formData.last_name}
                      onChange={(v) => setField("last_name", String(v))}
                      required
                    />

                    <div className="hidden xl:block" />

                    <FormInput
                      label="รหัสแผนก"
                      placeholder="ระบุรหัสแผนก"
                      type="number"
                      value={formData.dept_id}
                      onChange={(v) =>
                        setField("dept_id", v === "" ? "" : Number(v))
                      }
                    />

                    <FormInput
                      label="รหัวสาขา"
                      placeholder="ระบุรหัสสาขา"
                      type="number"
                      value={formData.branch_id}
                      onChange={(v) =>
                        setField("branch_id", v === "" ? "" : Number(v))
                      }
                    />

                    <div className="space-y-1.5 md:col-span-2 xl:col-span-1">
                      <label className="block text-sm font-medium text-gray-700 leading-tight">
                        วันที่ปิดสถานะ
                      </label>
                      <input
                        type="date"
                        value={formData.closed_date}
                        onChange={(e) =>
                          setField("closed_date", e.target.value)
                        }
                        className={inputClassName}
                      />
                      <p className="text-xs text-gray-500">
                        แสดงผล: {formatDateDMY(formData.closed_date)}
                      </p>
                    </div>

                    <div className="md:col-span-2 xl:col-span-3">
                      <FormInput
                        label="หมายเหตุ"
                        placeholder="ระบุหมายเหตุเพิ่มเติม"
                        value={formData.remark}
                        onChange={(v) => setField("remark", String(v))}
                        type="textarea"
                        rows={3}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-800">
                      สิทธิ์เข้าใช้งาน
                    </h4>
                    <p className="text-xs text-gray-500">
                      ใช้สำหรับ login และกำหนดบทบาทของผู้ใช้งาน
                    </p>
                  </div>
                  <div className="space-y-4">
                    <FormInput
                      label="Username"
                      placeholder="ระบุ Username"
                      value={formData.username}
                      onChange={(v) => setField("username", String(v))}
                      required
                    />

                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-gray-700 leading-tight">
                        Password{" "}
                        {editingId === null && (
                          <span className="text-red-500 ml-0.5">*</span>
                        )}
                      </label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setField("password", e.target.value)}
                        placeholder={
                          editingId !== null
                            ? "เว้นว่างเพื่อคงรหัสเดิม"
                            : "ระบุ Password"
                        }
                        autoComplete="new-password"
                        className={inputClassName}
                      />
                      {editingId !== null && (
                        <p className="text-xs text-gray-400">
                          เว้นว่างได้หากไม่ต้องการเปลี่ยนรหัสผ่าน
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-gray-700 leading-tight">
                        บทบาท (Role)
                      </label>
                      <select
                        value={formData.role_id}
                        onChange={(e) =>
                          setField(
                            "role_id",
                            e.target.value === "" ? "" : Number(e.target.value),
                          )
                        }
                        className={inputClassName}
                      >
                        <option value="">-- เลือกบทบาท --</option>
                        {ROLE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <IsActive
                    value={formData.is_active}
                    onChange={(v) =>
                      setFormData((prev) => ({ ...prev, is_active: v }))
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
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
      )}

      <DashboardMainTable
        title="รายการพนักงาน"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={paginatedItems as (EmployeeResult & { id?: string })[]}
        loading={loading}
        error={error}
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

export default EmployeePage;
