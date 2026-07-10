import { TbBuilding } from "react-icons/tb";
import { FaBuilding } from "react-icons/fa6";
import { useEffect, useMemo } from "react";

import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from "@/components";
import { LookupInput } from "@/components";
import type { ColumnDefinition } from "@/components";

import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";

import { useThailandGeography } from "@/regionAPI/th/hook";
import type { OgBranchRecord } from "@/regionAPI/og/og_branch/types";
import type { ThProvince } from "@/regionAPI/th/types";
import { useBranchPage } from "@/regionAPI/og/og_branch/useBranchPage";

const BranchSetup = () => {
  const {
    editingId,
    formData,
    updateField,
    searchTerm,
    setSearchTerm,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
    branches,
  } = useBranchPage();

  const { provinces = [], loadProvinces } = useThailandGeography();

  useEffect(() => {
    loadProvinces();
  }, [loadProvinces]);

  const getProvinceName = (provinceId: number | string) => {
    if (!provinceId || Number(provinceId) === 0) return "";
    const provList = provinces ?? [];

    let found = provList.find((p) => p && String(p.provinces_id) === String(provinceId));

    if (!found || found.provinces_id === 0) {
      found = provList.find(
        (p, index) => p && String(index + 1) === String(provinceId),
      );
    }

    return found ? found.name_th : "-";
  };

  const filteredItems = useMemo(() => {
    const list = branches ?? [];
    if (!searchTerm) return list;
    const term = searchTerm.toLowerCase();
    return list.filter(
      (item) =>
        item &&
        (String(item.og_branch_code ?? "")
          .toLowerCase()
          .includes(term) ||
          String(item.og_branch_name ?? "")
            .toLowerCase()
            .includes(term) ||
          getProvinceName(item.og_branch_province_id)
            .toLowerCase()
            .includes(term)),
    );
  }, [branches, searchTerm, provinces]);

  const pagedItems = useMemo(() => {
    const start = (pagination.currentPage - 1) * (pagination.pageSize ?? 10);
    return filteredItems.slice(start, start + (pagination.pageSize ?? 10));
  }, [filteredItems, pagination.currentPage, pagination.pageSize]);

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
                let targetId = item.provinces_id;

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
        <NotifySave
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
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสสาขา, ชื่อสาขา, จังหวัด..."
            />
            </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: filteredItems.length,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default BranchSetup;
