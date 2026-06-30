import { useEffect, useMemo, useState } from "react";
import { TbX, TbBriefcase } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import { DashboardMainTable, InlineCreateSelect } from "@/components";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import { filterItems } from "../../../shared/utils/filterUtils";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useCtmCareer } from "@/regionAPI/ctm/ctm_career";
import { useCtmOccupationGroup } from "@/regionAPI/ctm/ctm_occupation_group";
import type {
  CtmCareerRecord,
  CtmCareerUpsertPayload,
} from "@/regionAPI/ctm/ctm_career/types";
import type { CtmOccupationGroupUpsertPayload } from "@/regionAPI/ctm/ctm_occupation_group/types";
import type { ColumnDefinition } from "@/components";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import {
  trackChanges,
  createAuditEntry,
} from "@/features/parameters/shared/utils/auditLogger";

const defaultFormData: CtmCareerUpsertPayload = {
  code: "",
  name: "",
  score: 0,
  is_active: true,
  occupation_group_id: null,
};

const defaultOccupationGroupForm: CtmOccupationGroupUpsertPayload = {
  code: "",
  name: "",
  is_active: true,
};

const CareersPage = () => {
  const { account } = useAuth();
  const { data, loading, error, createItem, updateItem } = useCtmCareer();
  const {
    data: occupationGroups,
    createItem: createOccupationGroup,
  } = useCtmOccupationGroup();
  const [items, setItems] = useState<CtmCareerRecord[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<CtmCareerUpsertPayload>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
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
    () => new Map(occupationGroups.map((g) => [g.id, g])),
    [occupationGroups],
  );

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["name", "code"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  const validateForm = () => {
    if (
      !formData.occupation_group_id ||
      !formData.code.trim() ||
      !formData.name.trim() ||
      isNaN(Number(formData.score))
    ) {
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณาเลือกกลุ่มอาชีพ กรอกรหัสอาชีพ ชื่ออาชีพ และคะแนน",
      );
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

    const payloadWithCompany = {
      ...formData,
      company_os_id: account?.company_os_id ?? null,
    };

    try {
      if (editingId !== null) {
        await updateItem(editingId, payloadWithCompany);
        const originalItem = items.find((i) => i.id === editingId);
        if (originalItem) {
          const changes = trackChanges(originalItem, formData, [
            "code",
            "name",
            "score",
            "is_active",
            "remark",
            "occupation_group_id",
          ]);
          if (changes.length > 0) {
            createAuditEntry({
              action_type: "UPDATE",
              module_name: "SETUP_CAREER",
              ref_no: formData.code,
              performed_by: account?.acc_fname
                ? `${account.acc_fname} ${account.acc_lname || ""}`.trim()
                : account?.acc_user || "System User",
              changes,
            });
          }
        }
      } else {
        await createItem(payloadWithCompany);
        createAuditEntry({
          action_type: "CREATE",
          module_name: "SETUP_CAREER",
          ref_no: formData.code,
          performed_by: account?.acc_fname
            ? `${account.acc_fname} ${account.acc_lname || ""}`.trim()
            : account?.acc_user || "System User",
          changes: trackChanges({}, formData, [
            "code",
            "name",
            "score",
            "is_active",
            "remark",
            "occupation_group_id",
          ]),
        });
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving career:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลอาชีพได้",
      );
    }
  };

  const handleEdit = (item: CtmCareerRecord) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      score: item.score ?? 0,
      is_active: item.is_active ?? true,
      remark: item.remark,
      min_age: item.min_age,
      max_age: item.max_age,
      min_income: item.min_income,
      max_income: item.max_income,
      occupation_group_id: item.occupation_group_id ?? null,
    });
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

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
        header: "กลุ่มอาชีพ",
        key: "occupation_group_id",
        width: "20%",
        render: (item) => {
          const group = item.occupation_group_id
            ? occupationGroupMap.get(item.occupation_group_id)
            : undefined;
          return group ? `${group.code} - ${group.name}` : "-";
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
    [occupationGroupMap],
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
