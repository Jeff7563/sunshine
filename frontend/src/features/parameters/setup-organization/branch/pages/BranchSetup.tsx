import { TbBuilding } from "react-icons/tb";
import { FaBuilding } from "react-icons/fa6";
import { useState, useMemo, useEffect } from "react";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { LookupInput } from "@/components";
import type { ColumnDefinition } from "@/components";

import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";

import { useOgBranch } from "@/regionAPI/og/og_branch/hook";
import { useThailandGeography } from "@/regionAPI/th/hook";
import type { OgBranchRecord } from "@/regionAPI/og/og_branch/types";
import type { ThProvince } from "@/regionAPI/th/types";
import { Alert } from "@/utils/sweetalert";

const DEFAULT_FORM_DATA = {
  og_branch_code: "",
  og_branch_name: "",
  og_branch_status: true,
  og_branch_province_id: 0,
};

type BranchFormData = typeof DEFAULT_FORM_DATA;

const BranchSetup = () => {
  const {
    data: apiBranches = [],
    createBranch,
    updateBranch,
    deleteBranch,
  } = useOgBranch();
  const { provinces = [], loadProvinces } = useThailandGeography();


  useEffect(() => {
    loadProvinces();
  }, [loadProvinces]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<BranchFormData>(DEFAULT_FORM_DATA);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

 
  const getProvinceName = (provinceId: number | string) => {
    if (!provinceId || Number(provinceId) === 0) return "";
    const provList = provinces ?? [];

    // ลองค้นหาจาก ID ปกติก่อน
    let found = provList.find((p) => p && String(p.id) === String(provinceId));

    //ถ้าเจอเป็น 0 ให้ +1
    if (!found || found.id === 0) {
      found = provList.find(
        (p, index) => p && String(index + 1) === String(provinceId),
      );
    }

    return found ? found.name_th : "-";
  };

  const updateField = (key: keyof BranchFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleEdit = (item: OgBranchRecord) => {
    if (!item) return;
    setEditingId(item.og_branch_id);
    setFormData({
      og_branch_code: item.og_branch_code ?? "",
      og_branch_name: item.og_branch_name ?? "",
      og_branch_status: item.og_branch_status ?? true,
      og_branch_province_id: item.og_branch_province_id
        ? Number(item.og_branch_province_id)
        : 0,
    });
    document.getElementById("form-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (confirm("คุณแน่ใจหรือไม่ที่จะลบสาขานี้?")) {
      try {
        await deleteBranch(id);
        Alert.success("สำเร็จ", "ลบข้อมูลสาขาเรียบร้อยแล้ว");
        resetForm();
      } catch (error) {
        console.error(error);
        Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบข้อมูลสาขาได้");
      }
    }
  };

  const handleSubmit = async () => {
    if (!formData.og_branch_code || !formData.og_branch_name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสและชื่อสาขา");
      return;
    }

    if (
      !formData.og_branch_province_id ||
      Number(formData.og_branch_province_id) === 0
    ) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาเลือกจังหวัด");
      return;
    }

    try {
      if (editingId) {
        await updateBranch(editingId, formData);
        Alert.success("สำเร็จ", "แก้ไขข้อมูลสาขาเรียบร้อยแล้ว");
      } else {
        await createBranch(formData);
        Alert.success("สำเร็จ", "เพิ่มสาขาใหม่เรียบร้อยแล้ว");
      }
      resetForm();
    } catch (error) {
      console.error(error);
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลสาขาได้");
    }
  };

  const resetForm = () => {
    setFormData(DEFAULT_FORM_DATA);
    setEditingId(null);
  };

  const filteredItems = useMemo(() => {
    const list = apiBranches ?? [];
    return list.filter(
      (item) =>
        item &&
        (String(item.og_branch_code ?? "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
          String(item.og_branch_name ?? "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          getProvinceName(item.og_branch_province_id)
            .toLowerCase()
            .includes(searchTerm.toLowerCase())),
    );
  }, [apiBranches, searchTerm, provinces]);

  const pagedItems = useMemo(() => {
    return filteredItems.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize,
    );
  }, [filteredItems, currentPage, pageSize]);

  const columns: ColumnDefinition<OgBranchRecord>[] = [
    {
      header: "รหัสสาขา",
      key: "og_branch_code",
      width: "12%",
    },
    {
      header: "ชื่อสาขา",
      key: "og_branch_name",
      width: "18%",
    },
    {
      header: "จังหวัด",
      key: "og_branch_province_id",
      width: "15%",
      align: "center",
      render: (item: OgBranchRecord) => {
        if (!item || !item.og_branch_province_id) return "";

        return getProvinceName(item.og_branch_province_id);
      },
    },
    {
      header: "สถานะทำงาน",
      key: "og_branch_status",
      align: "center",
      width: "10%",
      render: (item: OgBranchRecord) => {
        if (!item) return "-";
        return (
          <span
            className={
              item.og_branch_status ? "text-green-600" : "text-gray-500"
            }
          >
            {item.og_branch_status ? "เปิด" : "ปิด"}
          </span>
        );
      },
    },
    {
      header: "จัดการ",
      align: "center",
      width: "100px",
      render: (item: OgBranchRecord) => {
        if (!item) return null;
        return (
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.og_branch_id)}
          />
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="จัดการสาขา"
        subtitle="จัดการข้อมูลสาขาขององค์กรที่ใช้ในระบบ"
        icon={FaBuilding}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูลสาขา" : "เพิ่มข้อมูลสาขาใหม่"}
        icon={TbBuilding}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FormInput
            label="รหัสสาขา"
            placeholder="เช่น BR001"
            required
            value={formData.og_branch_code}
            onChange={(v: any) => updateField("og_branch_code", v)}
          />
          <FormInput
            label="ชื่อสาขา"
            placeholder="เช่น สำนักงานใหญ่"
            required
            value={formData.og_branch_name}
            onChange={(v: any) => updateField("og_branch_name", v)}
          />

          <LookupInput
            label="จังหวัด"
            placeholder="เช่น สกลนคร"
            value={
              !formData.og_branch_province_id ||
              formData.og_branch_province_id === 0
                ? ""
                : String(formData.og_branch_province_id)
            }
            displayValue={getProvinceName(formData.og_branch_province_id)}
            onSelect={(item: ThProvince) => {
              if (item) {
                let targetId = item.id;

                if (!targetId || targetId === 0) {
                  const provList = provinces ?? [];
                  const idx = provList.findIndex(
                    (p) => p && p.name_th === item.name_th,
                  );
                  if (idx >= 0) {
                    targetId = idx + 1;
                  }
                }

                if (targetId) {
                  updateField("og_branch_province_id", Number(targetId));
                }
              }
            }}
            lookupColumns={[{ key: "name_th", label: "จังหวัด", width: "45%" }]}
            lookupData={(provinces ?? []).filter((item: any) => item.is_active !== false)}
            lookupTitle="ค้นหาจังหวัด"
            selectOnRowClick={true}
            selectedRowId={formData.og_branch_province_id || null}
          />
        </div>
        <div className="mt-4">
          <IsActive
            value={formData.og_branch_status}
            onChange={(v: boolean) => updateField("og_branch_status", v)}
          />
        </div>
        <SetupFormActions
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
         formData={formData}/>
      </FormSection>

      <DashboardMainTable
        title="รายการสาขา"
        subtitle="ข้อมูลสาขาทั้งหมด"
        icon={FaBuilding}
        columns={columns}
        data={pagedItems.map((item) => ({
          ...item,
          id: item ? item.og_branch_id : Math.random(),
        }))}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสสาขา, ชื่อสาขา, จังหวัด..."
            />
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มสาขาใหม่" />
            )}
          </>
        }
        pagination={{
          currentPage: currentPage,
          totalItems: filteredItems.length,
          pageSize: pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: setPageSize,
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default BranchSetup;
