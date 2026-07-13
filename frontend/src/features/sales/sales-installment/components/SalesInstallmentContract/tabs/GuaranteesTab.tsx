import { useEffect, useState } from "react";
import { SectionLabel, tableActionBtn } from "../../../../components/SalesUI";
import { INST_INLINE_INPUT } from "../installmentFormStyles";
import { FaPlus } from "react-icons/fa6";
import type {
  SalesInstallmentCollateral,
  SalesInstallmentGuarantor,
} from "@/regionAPI/sl/sl_sales_installment/type";

const thCls =
  "bg-slate-50 px-2 py-2 text-left text-xs font-semibold text-slate-600 border-b border-slate-200";

type TableColumn = { key: string; placeholder?: string };

type TableRowProps = {
  row: { id: number } & Record<string, string | number>;
  idx: number;
  selected: boolean;
  checked: boolean;
  onSelect: () => void;
  onToggleCheck: () => void;
  columns: TableColumn[];
  onChange: (id: number, key: string, value: string) => void;
};

const TableRow = ({
  row,
  idx,
  selected,
  checked,
  onSelect,
  onToggleCheck,
  columns,
  onChange,
}: TableRowProps) => {
  return (
    <tr
      onClick={onSelect}
      className={`
        group cursor-pointer transition-colors border-b border-gray-50 last:border-0
        ${selected || checked ? "bg-primary-50/50" : "hover:bg-gray-50/50"}
      `}
    >
      <td className="px-2 py-1.5 text-center" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggleCheck}
          className="h-4 w-4 accent-primary-600 cursor-pointer"
          aria-label={`เลือกแถว ${idx + 1}`}
        />
      </td>
      <td className="px-2 py-1.5 text-center text-xs font-medium text-gray-500">
        {idx + 1}
      </td>
      {columns.map((col) => (
        <td key={col.key} className="px-2 py-1">
          <input
            type="text"
            value={String(row[col.key] ?? "")}
            onChange={(e) => onChange(Number(row.id), col.key, e.target.value)}
            onClick={(e) => e.stopPropagation()}
            placeholder={col.placeholder}
            className={`${INST_INLINE_INPUT} ${selected ? "focus:ring-1 focus:ring-primary-500/20" : ""}`}
          />
        </td>
      ))}
    </tr>
  );
};

type GuaranteesTabProps = {
  guarantors: SalesInstallmentGuarantor[];
  selectedG: number | null;
  updateGuarantor: (
    id: number,
    key: keyof SalesInstallmentGuarantor,
    value: string,
  ) => void;
  addGuarantor: () => void;
  removeGuarantor: (ids?: number | number[]) => void;
  setSelectedG: (id: number | null) => void;
  collaterals: SalesInstallmentCollateral[];
  selectedC: number | null;
  updateCollateral: (
    id: number,
    key: keyof SalesInstallmentCollateral,
    value: string,
  ) => void;
  addCollateral: () => void;
  removeCollateral: (ids?: number | number[]) => void;
  setSelectedC: (id: number | null) => void;
  setModal?: (key: string, open: boolean) => void;
};

export const GuaranteesTab = ({
  guarantors,
  selectedG,
  updateGuarantor,
  addGuarantor,
  removeGuarantor,
  setSelectedG,
  collaterals,
  selectedC,
  updateCollateral,
  addCollateral,
  removeCollateral,
  setSelectedC,
  setModal,
}: GuaranteesTabProps) => {
  const [checkedGIds, setCheckedGIds] = useState<number[]>([]);
  const [checkedCIds, setCheckedCIds] = useState<number[]>([]);

  useEffect(() => {
    const ids = new Set(guarantors.map((g) => g.id));
    setCheckedGIds((prev) => prev.filter((id) => ids.has(id)));
  }, [guarantors]);

  useEffect(() => {
    const ids = new Set(collaterals.map((c) => c.id));
    setCheckedCIds((prev) => prev.filter((id) => ids.has(id)));
  }, [collaterals]);

  const selectedGuarantor =
    selectedG !== null ? guarantors.find((g) => g.id === selectedG) : undefined;
  const canOpenAddress = Boolean(selectedGuarantor?.code?.trim());

  const allGChecked =
    guarantors.length > 0 && checkedGIds.length === guarantors.length;
  const allCChecked =
    collaterals.length > 0 && checkedCIds.length === collaterals.length;

  const toggleGCheck = (id: number) => {
    setCheckedGIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleCCheck = (id: number) => {
    setCheckedCIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleAllG = () => {
    setCheckedGIds(allGChecked ? [] : guarantors.map((g) => g.id));
  };

  const toggleAllC = () => {
    setCheckedCIds(allCChecked ? [] : collaterals.map((c) => c.id));
  };

  const handleRemoveGuarantors = () => {
    if (checkedGIds.length === 0) return;
    removeGuarantor(checkedGIds);
    setCheckedGIds([]);
  };

  const handleRemoveCollaterals = () => {
    if (checkedCIds.length === 0) return;
    removeCollateral(checkedCIds);
    setCheckedCIds([]);
  };

  return (
    <div className="pb-6 mb-6 space-y-4">
      <div className="space-y-4">
        <div>
          <SectionLabel>ผู้ค้ำประกัน</SectionLabel>
          <div className="flex gap-4">
            <div className="flex-1 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={`${thCls} text-center`} style={{ width: 40 }}>
                      <input
                        type="checkbox"
                        checked={allGChecked}
                        disabled={guarantors.length === 0}
                        onChange={toggleAllG}
                        className="h-4 w-4 accent-primary-600 cursor-pointer disabled:cursor-not-allowed"
                        aria-label="เลือกผู้ค้ำทั้งหมด"
                      />
                    </th>
                    <th className={thCls} style={{ width: 44 }}>
                      ลำดับ
                    </th>
                    <th className={thCls} style={{ width: 140 }}>
                      <span className="text-red-400">*</span> รหัสผู้ค้า
                    </th>
                    <th className={thCls}>ชื่อผู้ค้า</th>
                    <th className={thCls} style={{ width: 150 }}>
                      <span className="text-red-400">*</span> ความสัมพันธ์
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {guarantors.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-sm text-gray-300"
                      >
                        ยังไม่มีข้อมูล — กด{" "}
                        <span className="font-bold text-accent-400">เพิ่ม</span>{" "}
                        เพื่อเพิ่มผู้ค้ำประกัน
                      </td>
                    </tr>
                  ) : (
                    guarantors.map((g, idx) => (
                      <TableRow
                        key={g.id}
                        row={
                          g as unknown as { id: number } & Record<
                            string,
                            string | number
                          >
                        }
                        idx={idx}
                        selected={selectedG === g.id}
                        checked={checkedGIds.includes(g.id)}
                        onSelect={() => setSelectedG(g.id)}
                        onToggleCheck={() => toggleGCheck(g.id)}
                        columns={[
                          { key: "code", placeholder: "รหัส" },
                          { key: "name", placeholder: "ชื่อ-นามสกุล" },
                          { key: "relation", placeholder: "ความสัมพันธ์" },
                        ]}
                        onChange={(id, key, val) =>
                          updateGuarantor(
                            id,
                            key as keyof SalesInstallmentGuarantor,
                            val,
                          )
                        }
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={addGuarantor}
                className={tableActionBtn}
              >
                <FaPlus className="inline mr-1 h-3 w-3" /> เพิ่ม
              </button>
              <button
                type="button"
                onClick={handleRemoveGuarantors}
                disabled={checkedGIds.length === 0}
                className={tableActionBtn}
              >
                − ลบ
              </button>
              <button
                type="button"
                disabled={!canOpenAddress}
                onClick={() => setModal?.("guarantorAddress", true)}
                className={tableActionBtn}
              >
                ที่อยู่ผู้ค้า
              </button>
              <button type="button" className={tableActionBtn}>
                บันทึก
              </button>
            </div>
          </div>
        </div>

        <div>
          <SectionLabel>หลักทรัพย์</SectionLabel>
          <div className="flex gap-4">
            <div className="flex-1 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={`${thCls} text-center`} style={{ width: 40 }}>
                      <input
                        type="checkbox"
                        checked={allCChecked}
                        disabled={collaterals.length === 0}
                        onChange={toggleAllC}
                        className="h-4 w-4 accent-primary-600 cursor-pointer disabled:cursor-not-allowed"
                        aria-label="เลือกหลักทรัพย์ทั้งหมด"
                      />
                    </th>
                    <th className={thCls} style={{ width: 44 }}>
                      ลำดับ
                    </th>
                    <th className={thCls} style={{ width: 140 }}>
                      <span className="text-red-400">*</span> รหัสหลักทรัพย์
                    </th>
                    <th className={thCls}>รายละเอียด</th>
                    <th className={thCls} style={{ width: 150 }}>
                      <span className="text-red-400">*</span> หมายเหตุ
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {collaterals.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-sm text-gray-300"
                      >
                        ยังไม่มีข้อมูล — กด{" "}
                        <span className="font-bold text-accent-400">เพิ่ม</span>{" "}
                        เพื่อเพิ่มหลักทรัพย์
                      </td>
                    </tr>
                  ) : (
                    collaterals.map((c, idx) => (
                      <TableRow
                        key={c.id}
                        row={
                          c as unknown as { id: number } & Record<
                            string,
                            string | number
                          >
                        }
                        idx={idx}
                        selected={selectedC === c.id}
                        checked={checkedCIds.includes(c.id)}
                        onSelect={() => setSelectedC(c.id)}
                        onToggleCheck={() => toggleCCheck(c.id)}
                        columns={[
                          { key: "code", placeholder: "รหัส" },
                          { key: "detail", placeholder: "รายละเอียด" },
                          { key: "note", placeholder: "หมายเหตุ" },
                        ]}
                        onChange={(id, key, val) =>
                          updateCollateral(
                            id,
                            key as keyof SalesInstallmentCollateral,
                            val,
                          )
                        }
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={addCollateral}
                className={tableActionBtn}
              >
                <FaPlus className="inline mr-1 h-3 w-3" /> เพิ่ม
              </button>
              <button
                type="button"
                onClick={handleRemoveCollaterals}
                disabled={checkedCIds.length === 0}
                className={tableActionBtn}
              >
                − ลบ
              </button>
              <button type="button" className={tableActionBtn}>
                รายละเอียด
              </button>
              <button type="button" className={tableActionBtn}>
                บันทึก
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
