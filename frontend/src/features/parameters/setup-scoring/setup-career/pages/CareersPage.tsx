import { useMemo, useState } from "react";
import { TbX, TbBriefcase } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "@/utils/alerts/sweetalert";

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import { InlineCreateSelect, SectionTitle, BodyText, Pagination } from "@/components";
import { usePagination } from "@/components/pagination";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import { useAuth } from "@/regionAPI/auth/useAuth";
import { useCtmOccupationGroup } from "@/regionAPI/ctm/ctm_occupation_group";
import type {
  CtmOccupationGroupRecord,
  CtmOccupationGroupUpsertPayload,
} from "@/regionAPI/ctm/ctm_occupation_group/types";
import { useCareerPage } from "@/regionAPI/ctm/ctm_career/controller";
import CareerGroupList from "../components/CareerGroupList";
import type { CareerGroupSection } from "../components/CareerGroupList";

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

  const { data, createItem: createOccupationGroup } = useCtmOccupationGroup();
  const occupationGroups: CtmOccupationGroupRecord[] = data;

  const [isOccupationGroupModalOpen, setIsOccupationGroupModalOpen] =
    useState(false);
  const [occupationGroupForm, setOccupationGroupForm] =
    useState<CtmOccupationGroupUpsertPayload>(defaultOccupationGroupForm);
  const [isSubmittingOccupationGroup, setIsSubmittingOccupationGroup] =
    useState(false);
  /** null = แสดงทุกกลุ่ม */
  const [groupFilterId, setGroupFilterId] = useState<number | null>(null);
  const [pageSize, setPageSize] = useState(10);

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

  const groupFilteredItems = useMemo(() => {
    if (groupFilterId == null) return filteredItems;
    return filteredItems.filter(
      (item) => item.occupation_group_id === groupFilterId,
    );
  }, [filteredItems, groupFilterId]);

  const pagination = usePagination({
    items: groupFilteredItems,
    pageSize,
    resetDeps: [searchTerm, groupFilterId, pageSize],
  });

  const totalGroupCount = useMemo(() => {
    const keys = new Set(
      groupFilteredItems.map((item) =>
        item.occupation_group_id == null
          ? "ungrouped"
          : String(item.occupation_group_id),
      ),
    );
    return keys.size;
  }, [groupFilteredItems]);

  const careerGroups: CareerGroupSection[] = useMemo(() => {
    type Bucket = CareerGroupSection & { sortCode: string };
    const buckets = new Map<string, Bucket>();

    for (const item of pagination.pagedItems) {
      const groupId = item.occupation_group_id ?? null;
      let key: string;
      let label: string;
      let sortCode: string;

      if (groupId == null) {
        key = "ungrouped";
        label = "ไม่ระบุกลุ่ม";
        sortCode = "\uffff";
      } else {
        const group = occupationGroupMap.get(groupId);
        if (group) {
          key = `group-${groupId}`;
          label = `${group.code} - ${group.name}`;
          sortCode = group.code;
        } else {
          key = `deleted-${groupId}`;
          label = `กลุ่มที่ถูกลบแล้ว (#${groupId})`;
          sortCode = `\ufffe-${groupId}`;
        }
      }

      const existing = buckets.get(key);
      if (existing) {
        existing.items.push(item);
      } else {
        buckets.set(key, { key, groupId, label, items: [item], sortCode });
      }
    }

    return Array.from(buckets.values())
      .sort((a, b) => a.sortCode.localeCompare(b.sortCode, "th"))
      .map(({ key, groupId, label, items }) => ({
        key,
        groupId,
        label,
        items,
      }));
  }, [pagination.pagedItems, occupationGroupMap]);

  const handleOccupationGroupSubmit = async () => {
    if (!occupationGroupForm.code.trim() || !occupationGroupForm.name.trim()) {
      await Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสและชื่อกลุ่มอาชีพ");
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

      <section className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="bg-white border-b border-gray-100 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="shrink-0 p-1.5 rounded-lg bg-primary-50 border border-primary-100 text-primary-500">
              <FaListUl size={16} />
            </div>
            <div>
              <SectionTitle
                as="h3"
                className="font-semibold leading-tight tracking-tight text-[15px] text-gray-900"
              >
                รายการข้อมูลอาชีพ
              </SectionTitle>
              <BodyText className="text-xs font-normal text-gray-400 mt-0.5 tracking-wide">
                {groupFilteredItems.length} รายการ · {totalGroupCount} กลุ่ม
              </BodyText>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <select
              value={groupFilterId ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                setGroupFilterId(v === "" ? null : Number(v));
              }}
              className="min-w-[200px] py-2 px-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
              aria-label="กรองกลุ่มอาชีพ"
            >
              <option value="">กลุ่มอาชีพทั้งหมด</option>
              {occupationGroups
                .slice()
                .sort((a, b) => a.code.localeCompare(b.code, "th"))
                .map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.code} - {g.name}
                  </option>
                ))}
            </select>
            <div className="w-64">
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหาชื่ออาชีพ..."
              />
            </div>
          </div>
        </div>

        {error ? (
          <div className="px-6 py-4 text-sm text-red-600">{error}</div>
        ) : (
          <>
            <CareerGroupList
              groups={careerGroups}
              loading={loading}
              onEdit={handleEdit}
            />
            <Pagination
              currentPage={pagination.currentPage}
              totalItems={pagination.totalItems}
              pageSize={pageSize}
              onPageChange={pagination.setCurrentPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[10, 20, 50]}
            />
          </>
        )}
      </section>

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
