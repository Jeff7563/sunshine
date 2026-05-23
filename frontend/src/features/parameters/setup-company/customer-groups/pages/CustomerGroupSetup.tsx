import { useEffect, useMemo, useState, useRef } from "react";
import { TbX, TbUsers } from "react-icons/tb";
import { FaUsers } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from '../../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { filterItems } from '../../../shared/utils/filterUtils';
import ActionButtons from '../../../shared/components/ActionButtons';
import type { CustomerGroupItem, CustomerGroupFormState } from '../types';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import { useCtmGroup } from '@/regionAPI';
import SetupAddButton from '../../../shared/components/SetupAddButton';
import { validateForm, customerGroupSchema } from "../../../../../utils/validation";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const defaultFormData: CustomerGroupFormState = {
  group_code: "",
  group_name: "",
  discount: 0,
  is_active: true,
};

const CustomerGroupSetup = () => {
  const {
    data,
    loading,
    error,
    createGroup,
    updateGroup,
    deleteGroup,
  } = useCtmGroup();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<CustomerGroupFormState>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isSaving, setIsSaving] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

  // Map backend record to local interface
  const items = useMemo<CustomerGroupItem[]>(() => {
    return data.map((item) => ({
      id: item.id,
      group_code: item.code,
      group_name: item.name,
      discount: 0, // Backend does not support discount, defaulting to 0
      is_active: item.is_active,
    }));
  }, [data]);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["group_code", "group_name"],
      }),
    [items, searchTerm],
  );

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const columns: ColumnDefinition<CustomerGroupItem>[] = [
    {
      header: "รหัสกลุ่ม",
      key: "group_code",
      width: "25%",
    },
    {
      header: 'ชื่อกลุ่ม',
      key: 'group_name',
      width: '55%',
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
      render: (item: CustomerGroupItem) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const validateFormData = (): boolean => {
    const errors = validateForm(customerGroupSchema, {
      ...formData,
      discount: typeof formData.discount === "string" ? parseFloat(formData.discount) : formData.discount,
    });
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors).find(
        (err) => typeof err === "string",
      );
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        (firstError as string) || "กรุณาตรวจสอบข้อมูลที่กรอก",
      );
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!validateFormData()) return;

    setIsSaving(true);
    try {
      const payload = {
        code: formData.group_code,
        name: formData.group_name,
        is_active: formData.is_active ?? true,
      };

      if (editingId !== null) {
        await updateGroup(editingId, payload);
      } else {
        await createGroup(payload);
      }

      await Alert.success(
        editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
        editingId !== null ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว'
      );

      resetForm();
    } catch (err) {
      console.error("Error saving customer group:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถบันทึกข้อมูลกลุ่มลูกค้าได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: CustomerGroupItem) => {
    setEditingId(item.id);
    setFormData({
      group_code: item.group_code,
      group_name: item.group_name,
      discount: item.discount,
      is_active: item.is_active ?? true,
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
      await deleteGroup(id);
      await Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
    } catch (err) {
      console.error("Error deleting customer group:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลกลุ่มลูกค้าได้",
      );
    }
  };

  const headerActions = (
    <>
      <SearchFilter
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="ค้นหารหัสกลุ่ม, ชื่อกลุ่ม..."
      />
      {!showForm && editingId === null && (
        <SetupAddButton onClick={() => setShowForm(true)} />
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="กลุ่มลูกค้า"
        subtitle="จัดการข้อมูลกลุ่มลูกค้า"
        icon={TbUsers}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={
            editingId !== null ? "แก้ไขกลุ่มลูกค้า" : "เพิ่มกลุ่มลูกค้าใหม่"
          }
          icon={TbUsers}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="รหัสกลุ่ม"
              placeholder="ระบุรหัสกลุ่มลูกค้า"
              value={formData.group_code}
              onChange={(value) =>
                setFormData({ ...formData, group_code: String(value) })
              }
              required
            />
            <FormInput
              label="ชื่อกลุ่ม"
              placeholder="ระบุชื่อกลุ่มลูกค้า"
              value={formData.group_name}
              onChange={(value) =>
                setFormData({ ...formData, group_name: String(value) })
              }
              required
            />
            <div className="flex items-center">
              <IsActive
                value={Boolean(formData.is_active ?? true)}
                onChange={(v) => setFormData({ ...formData, is_active: v })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving
                ? "กำลังบันทึก..."
                : editingId !== null
                  ? "บันทึกการแก้ไข"
                  : "บันทึกข้อมูล"}
            </button>
            <button
              onClick={resetForm}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          </div>
        </FormSection>
      )}

      <DashboardMainTable
        title="รายการกลุ่มลูกค้า"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaUsers}
        columns={columns}
        data={paginatedItems}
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

export default CustomerGroupSetup;
