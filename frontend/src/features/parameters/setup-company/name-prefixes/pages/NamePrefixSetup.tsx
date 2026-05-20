import { useState, useMemo, useRef, useEffect } from "react";
import { TbX, TbUser } from "react-icons/tb";
import { FaUser } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

<<<<<<< HEAD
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
import AddDataButton from "../../../shared/components/AddDataButton";
=======
import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { NamePrefix, NamePrefixFormData } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import ActionButtons from '../../../shared/components/ActionButtons';
import { useCtmPrefix } from '@/regionAPI';
>>>>>>> c210bc1da257681e17a68602b96640504cae594f

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const INITIAL_NAME_PREFIX_FORM: NamePrefixFormData = {
  prefixCode: '',
  prefixName: '',
};

const NamePrefixSetup = () => {
<<<<<<< HEAD
  const [items, setItems] = useState<NamePrefix[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<NamePrefixFormData>(
    INITIAL_NAME_PREFIX_FORM as any,
  );
=======
  const {
    data,
    loading,
    createPrefix,
    updatePrefix,
    deletePrefix,
  } = useCtmPrefix();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<NamePrefixFormData>(INITIAL_NAME_PREFIX_FORM);
>>>>>>> c210bc1da257681e17a68602b96640504cae594f
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

<<<<<<< HEAD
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
=======
  // Map backend record to local interface
  const items = useMemo(() => {
    return data.map((item) => ({
      id: item.id,
      prefixCode: item.code,
      prefixName: item.name,
    }));
  }, [data]);
>>>>>>> c210bc1da257681e17a68602b96640504cae594f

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
<<<<<<< HEAD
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
=======
      header: 'รหัสคำนำหน้าชื่อ',
      key: 'prefixCode',
      width: '20%',
    },
    {
      header: 'คำนำหน้าชื่อ (ภาษาไทย)',
      key: 'prefixName',
      width: '50%',
>>>>>>> c210bc1da257681e17a68602b96640504cae594f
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
<<<<<<< HEAD
    if (!formData.code || !formData.name) {
      await Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกข้อมูลที่จำเป็นทั้งหมด",
      );
=======
    if (!formData.prefixCode || !formData.prefixName) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกข้อมูลรหัสและชื่อคำนำหน้าชื่อให้ครบถ้วน');
>>>>>>> c210bc1da257681e17a68602b96640504cae594f
      return;
    }

    try {
<<<<<<< HEAD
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
=======
      const payload = {
        code: formData.prefixCode,
        name: formData.prefixName,
        is_active: true,
      };

      if (editingId) {
        await updatePrefix(editingId, payload);
        await Alert.success('บันทึกสำเร็จ', 'แก้ไขข้อมูลคำนำหน้าชื่อเรียบร้อยแล้ว');
      } else {
        await createPrefix(payload);
        await Alert.success('บันทึกสำเร็จ', 'เพิ่มข้อมูลคำนำหน้าชื่อเรียบร้อยแล้ว');
      }
      resetForm();
    } catch (err) {
      console.error(err);
      await Alert.error('ข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้');
>>>>>>> c210bc1da257681e17a68602b96640504cae594f
    }
  };

  const handleEdit = (item: NamePrefix) => {
    setEditingId(item.id);
    setFormData({
<<<<<<< HEAD
      code: item.code,
      name: item.name,
      remark: item.remark ?? "",
      is_active: item.is_active,
=======
      prefixCode: item.prefixCode,
      prefixName: item.prefixName,
>>>>>>> c210bc1da257681e17a68602b96640504cae594f
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
<<<<<<< HEAD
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
=======
    const result = await Alert.confirmDelete('คุณต้องการลบคำนำหน้าชื่อนี้หรือไม่?', 'การดำเนินการนี้ไม่สามารถย้อนกลับได้');
    if (!result.isConfirmed) return;
    try {
      await deletePrefix(id);
      await Alert.success('ลบสำเร็จ', 'ลบข้อมูลคำนำหน้าชื่อเรียบร้อยแล้ว');
    } catch (err) {
      console.error(err);
      await Alert.error('ข้อผิดพลาด', 'ไม่สามารถลบข้อมูลได้');
>>>>>>> c210bc1da257681e17a68602b96640504cae594f
    }
  };

  const resetForm = () => {
    setFormData(INITIAL_NAME_PREFIX_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const headerActions = (
    <>
      {!showForm && editingId === null && (
<<<<<<< HEAD
        <AddDataButton onClick={() => setShowForm(true)} />
=======
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
        >
          <TbPlus className="w-4 h-4" />
          เพิ่มคำนำหน้าชื่อ
        </button>
>>>>>>> c210bc1da257681e17a68602b96640504cae594f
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
<<<<<<< HEAD
      <SetupPageHeader
        title="คำนำหน้าชื่อ"
        subtitle="Setup Name Prefixes - จัดการข้อมูลคำนำหน้าชื่อ"
        icon={TbUser}
      />
=======
      <SetupPageHeader title="คำนำหน้าชื่อ" subtitle="Setup Name Prefixes - จัดการข้อมูลคำนำหน้าชื่อพนักงานและคู่ค้า" icon={TbUser} />
>>>>>>> c210bc1da257681e17a68602b96640504cae594f

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
<<<<<<< HEAD
          title={editingId ? "แก้ไขคำนำหน้าชื่อ" : "เพิ่มคำนำหน้าชื่อใหม่"}
=======
          title={editingId ? 'แก้ไขข้อมูลคำนำหน้าชื่อ' : 'เพิ่มข้อมูลคำนำหน้าชื่อ'}
>>>>>>> c210bc1da257681e17a68602b96640504cae594f
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
<<<<<<< HEAD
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
=======
              label="รหัสคำนำหน้าชื่อ"
              placeholder="เช่น Mr, Ms, Miss, Dr, นาย, นางสาว"
              value={formData.prefixCode}
              onChange={(value) => setFormData({ ...formData, prefixCode: String(value) })}
              required
            />
            <FormInput
              label="คำนำหน้าชื่อ (ภาษาไทย)"
              placeholder="เช่น นาย, นาง, นางสาว"
              value={formData.prefixName}
              onChange={(value) => setFormData({ ...formData, prefixName: String(value) })}
>>>>>>> c210bc1da257681e17a68602b96640504cae594f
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
