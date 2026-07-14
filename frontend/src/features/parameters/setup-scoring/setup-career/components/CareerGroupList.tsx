import { useMemo, useState } from "react";
import { TbChevronDown } from "react-icons/tb";
import { DataGrid } from "@/components";
import type { DataGridColumn } from "@/components";
import type { CtmCareerRecord } from "@/regionAPI/ctm/ctm_career/types";
import ActionButtons from "@/components/setup/ActionButtons";

export interface CareerGroupSection {
  key: string;
  groupId: number | null;
  label: string;
  items: CtmCareerRecord[];
}

interface CareerGroupListProps {
  groups: CareerGroupSection[];
  loading?: boolean;
  emptyMessage?: string;
  onEdit: (item: CtmCareerRecord) => void;
}

const CareerGroupList = ({
  groups,
  loading = false,
  emptyMessage = "ไม่พบข้อมูลอาชีพ",
  onEdit,
}: CareerGroupListProps) => {
  /** เก็บเฉพาะกลุ่มที่ผู้ใช้พับ — default เปิดทุกกลุ่ม โดยไม่ต้อง sync ใน useEffect */
  const [collapsedKeys, setCollapsedKeys] = useState<Set<string>>(
    () => new Set(),
  );

  const columns: DataGridColumn<CtmCareerRecord>[] = useMemo(
    () => [
      {
        header: "ลำดับ",
        key: "id",
        width: "10%",
        render: (_item, index) => index + 1,
      },
      {
        header: "รหัสอาชีพ",
        key: "code",
        width: "20%",
      },
      {
        header: "ชื่ออาชีพ",
        key: "name",
        width: "30%",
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
        key: "is_active",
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
        key: "actions",
        align: "center",
        width: "15%",
        render: (item) => <ActionButtons onEdit={() => onEdit(item)} />,
      },
    ],
    [onEdit],
  );

  const toggleGroup = (key: string) => {
    setCollapsedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="px-6 py-12 text-center text-sm text-gray-400">
        กำลังโหลดข้อมูล...
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className="px-6 py-12 text-center text-sm text-gray-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-100">
      {groups.map((group) => {
        const isOpen = !collapsedKeys.has(group.key);
        return (
          <div key={group.key}>
            <button
              type="button"
              onClick={() => toggleGroup(group.key)}
              className="w-full flex items-center justify-between gap-3 px-6 py-3.5 text-left hover:bg-gray-50/80 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-sm font-semibold text-gray-800 truncate">
                  {group.label}
                </span>
                <span className="shrink-0 px-2 py-0.5 rounded-md bg-primary-50 text-primary-600 text-xs font-semibold border border-primary-100">
                  {group.items.length}
                </span>
              </div>
              <TbChevronDown
                className={`w-4 h-4 shrink-0 text-gray-400 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-4 pb-4">
                <DataGrid
                  columns={columns}
                  data={group.items}
                  emptyMessage="ไม่มีอาชีพในกลุ่มนี้"
                  containerClassName="w-full overflow-x-auto rounded-xl border border-gray-100"
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default CareerGroupList;
