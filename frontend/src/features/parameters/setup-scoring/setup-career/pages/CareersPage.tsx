import { useMemo, useState } from "react";
import { TbX, TbBriefcase } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from '@/utils/alerts/sweetalert';

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable, InlineCreateSelect } from "@/components";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import { useAuth } from "@/regionAPI/auth/useAuth";
import { useCtmOccupationGroup } from "@/regionAPI/ctm/ctm_occupation_group";
import type { CtmCareerRecord } from "@/regionAPI/ctm/ctm_career/types";
import type {
  CtmOccupationGroupRecord,
  CtmOccupationGroupUpsertPayload,
} from "@/regionAPI/ctm/ctm_occupation_group/types";
import type { ColumnDefinition } from "@/components";
import ActionButtons from "@/components/setup/ActionButtons";
import { useCareerPage } from "@/regionAPI/ctm/ctm_career/useCareerPage";

const defaultOccupationGroupForm: CtmOccupationGroupUpsertPayload = {
  code: "",
  name: "",
  is_active: true,
};

const CareersPage = () => {
  const { account } = useAuth();
  const {
    editingId,
    formData,
    setFormData,
    searchTerm,
    setSearchTerm,
    filteredItems,
    handleSubmit,
    handleEdit,
    resetForm,
    loading,
    error,
  } = useCareerPage();

  const {
    data,
    createItem: createOccupationGroup,
  } = useCtmOccupationGroup();
  const occupationGroups: CtmOccupationGroupRecord[] = data;

  const [isOccupationGroupModalOpen, setIsOccupationGroupModalOpen] =
    useState(false);
  const [occupationGroupForm, setOccupationGroupForm] =
    useState<CtmOccupationGroupUpsertPayload>(defaultOccupationGroupForm);
  const [isSubmittingOccupationGroup, setIsSubmittingOccupationGroup] =
    useState(false);

  const occupationGroupOptions = useMemo(
    () =>
      occupationGroups
        .filter((g) => g.is_active !== false)
        .map((g) => ({
          value: g.id,
          label: `${g.code} - ${g.name}`,
        })),
    [occupationGroups],
  );

  const occupationGroupMap = useMemo(
    () =>
      new Map<number, CtmOccupationGroupRecord>(
        occupationGroups.map((g) => [g.id, g]),
      ),
    [occupationGroups],
  );

  const handleOccupationGroupSubmit = async () => {
    if (!occupationGroupForm.code.trim() || !occupationGroupForm.name.trim()) {
      await Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกรหัสและชื่อกลุ่มอาชีพ",
      );
      return;
    }

    setIsSubmittingOccupationGroup(true);
    try {
      const created = await createOccupationGroup({
        ...occupationGroupForm,
        company_os_id: account?.company_os_id ?? null,
      });
      setFormData((prev) => ({
        ...prev,
        occupation_group_id: created.id,
      }));
      setIsOccupationGroupModalOpen(false);
      setOccupationGroupForm(defaultOccupationGroupForm);
      await Alert.success("บันทึกสำเร็จ", "เพิ่มกลุ่มอาชีพเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error creating occupation group:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถเพิ่มกลุ่มอาชีพได้",
      );
    } finally {
      setIsSubmittingOccupationGroup(false);
    }
  };

  const columns: ColumnDefinition<CtmCareerRecord>[] = useMemo(
    () => [
      {
        header: "ลำดับ",
        key: "id",
        width: "10%",
        render: (_item, index) => index + 1,
      },
      {
        header: "กลุ่มอาชีพ",
        key: "occupation_group_id",
        width: "20%",
        render: (item) => {
          if (!item.occupation_group_id) return "-";
          const group = occupationGroupMap.get(item.occupation_group_id);
          if (group) return `${group.code} - ${group.name}`;
          // ผูกกับกลุ่มที่ถูกลบไปแล้ว — บอกความจริง ดีกว่าขึ้น "-" ให้เข้าใจผิดว่าไม่เคยเลือกไว้
          return (
            <span className="text-zinc-400 italic">
              กลุ่มที่ถูกลบแล้ว (#{item.occupation_group_id})
            </span>
          );
        },
      },
      {
        header: "รหัสอาชีพ",
        key: "code",
        width: "15%",
      },
      {
        header: "ชื่ออาชีพ",
        key: "name",
        width: "25%",
      },
      {
        header: "คะแนน",
        key: "score",
        align: "center",
        width: "15%",
        render: (item) => (
          <span className="inline-flex items-center justify-center w-12 h-7 rounded-lg bg-blue-50 text-blue-700 font-bold text-sm">
            {item.score ?? ""}
          </span>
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
        width: "15%",
        render: (item) => <ActionButtons onEdit={() => handleEdit(item)} />,
      },
    ],
    [occupationGroupMap, handleEdit],
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="อาชีพ"
        subtitle="จัดการข้อมูลอาชีพและกลุ่มอาชีพที่ใช้ในระบบ"
        icon={TbBriefcase}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูลอาชีพ" : "เพิ่มข้อมูลอาชีพใหม่"}
        icon={TbBriefcase}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <InlineCreateSelect
            label="กลุ่มอาชีพ"
            placeholder="เลือกหรือเพิ่มกลุ่มอาชีพ..."
            options={occupationGroupOptions}
            value={formData.occupation_group_id}
            onChange={(v) =>
              setFormData({
                ...formData,
                occupation_group_id: v ? Number(v) : null,
              })
            }
            onTriggerCreate={(searchTerm) => {
              setOccupationGroupForm({
                code: "",
                name: searchTerm,
                is_active: true,
              });
              setIsOccupationGroupModalOpen(true);
            }}
            required
          />
          <FormInput
            label="รหัสอาชีพ"
            placeholder="ระบุรหัสอาชีพ"
            value={formData.code}
            onChange={(value) =>
              setFormData({ ...formData, code: String(value) })
            }
            required
          />
          <FormInput
            label="ชื่ออาชีพ"
            placeholder="ระบุชื่ออาชีพ"
            value={formData.name}
            onChange={(value) =>
              setFormData({ ...formData, name: String(value) })
            }
            required
          />
          <FormInput
            label="คะแนน"
            type="number"
            placeholder="ระบุคะแนน"
            value={formData.score === 0 ? "" : formData.score}
            onChange={(value) =>
              setFormData({
                ...formData,
                score: value === "" ? 0 : Number(value),
              })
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
            className="flex items-center gap-2 bg-primary-500 text-primary-text px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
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

      <DashboardMainTable
        title="รายการข้อมูลอาชีพ"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={filteredItems}
        loading={loading}
        error={error}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาชื่ออาชีพ..."
            />
          </>
        }
      />

      {isOccupationGroupModalOpen && (
        <ModalFrame
          title="เพิ่มกลุ่มอาชีพใหม่"
          maxWidth="md"
          onClose={() => setIsOccupationGroupModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="รหัส"
              placeholder="เช่น OCC001"
              value={occupationGroupForm.code}
              onChange={(v) =>
                setOccupationGroupForm((prev) => ({
                  ...prev,
                  code: v as string,
                }))
              }
              required
            />
            <FormInput
              label="ชื่อ"
              placeholder="เช่น กลุ่มพนักงานบริษัท"
              value={occupationGroupForm.name}
              onChange={(v) =>
                setOccupationGroupForm((prev) => ({
                  ...prev,
                  name: v as string,
                }))
              }
              required
            />
            <IsActive
              value={occupationGroupForm.is_active ?? true}
              onChange={(v) =>
                setOccupationGroupForm((prev) => ({
                  ...prev,
                  is_active: v,
                }))
              }
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsOccupationGroupModalOpen(false)}
                className="min-w-[100px] px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleOccupationGroupSubmit}
                disabled={isSubmittingOccupationGroup}
                className="min-w-[100px] px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {isSubmittingOccupationGroup ? "กำลังบันทึก..." : "บันทึก"}
              </button>
            </div>
          </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default CareersPage;
