import { useCallback, useEffect, useMemo, useState } from "react";
import { SectionLabel } from "../../../../components/SalesUI";
import { INST_INLINE_INPUT } from "../installmentFormStyles";
import { FaPlus, FaTrash } from "react-icons/fa6";
import { TbMapPin } from "react-icons/tb";
import { HistoryTable, ColumnPicker, FilterPanel } from "@/features/sales/components/table-shell";
import { useStockTableColumns } from "@/regionAPI/hooks";
import { useRememberPreference } from "@/regionAPI/shared/useLocalStorageState";
import type {
  SalesInstallmentCollateral,
  SalesInstallmentGuarantor,
} from "@/regionAPI/sl/sl_sales_installment/type";

const GUARANTOR_ALL_COLUMN_KEYS = ["checkbox", "seq", "code", "name", "relation"];
const COLLATERAL_ALL_COLUMN_KEYS = ["checkbox", "seq", "code", "detail", "note"];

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

  const toggleGCheck = useCallback((id: number) => {
    setCheckedGIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const toggleCCheck = useCallback((id: number) => {
    setCheckedCIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const toggleAllG = useCallback(() => {
    setCheckedGIds(allGChecked ? [] : guarantors.map((g) => g.id));
  }, [allGChecked, guarantors]);

  const toggleAllC = useCallback(() => {
    setCheckedCIds(allCChecked ? [] : collaterals.map((c) => c.id));
  }, [allCChecked, collaterals]);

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

  const [guarantorFilterText, setGuarantorFilterText] = useState("");
  const [collateralFilterText, setCollateralFilterText] = useState("");
  const rememberGuarantorPreferences = useRememberPreference("sales.installment.guarantors.remember", true);
  const rememberCollateralPreferences = useRememberPreference("sales.installment.collaterals.remember", true);

  const filteredGuarantors = useMemo(() => {
    if (!guarantorFilterText) return guarantors;
    const searchStr = guarantorFilterText.toLowerCase();
    return guarantors.filter((g) =>
      (g.code || "").toLowerCase().includes(searchStr) ||
      (g.name || "").toLowerCase().includes(searchStr),
    );
  }, [guarantors, guarantorFilterText]);

  const filteredCollaterals = useMemo(() => {
    if (!collateralFilterText) return collaterals;
    const searchStr = collateralFilterText.toLowerCase();
    return collaterals.filter((c) =>
      (c.code || "").toLowerCase().includes(searchStr) ||
      (c.detail || "").toLowerCase().includes(searchStr),
    );
  }, [collaterals, collateralFilterText]);

  const guarantorColumnDefs = useMemo(() => [
    {
      key: "checkbox",
      header: (
        <input
          type="checkbox"
          checked={allGChecked}
          disabled={guarantors.length === 0}
          onChange={toggleAllG}
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
          className="h-4 w-4 accent-primary-600 cursor-pointer disabled:cursor-not-allowed"
          aria-label="เลือกผู้ค้ำทั้งหมด"
        />
      ),
      width: "40px",
      align: "center" as const,
      render: (g: SalesInstallmentGuarantor) => (
        <input
          type="checkbox"
          checked={checkedGIds.includes(g.id)}
          onChange={() => toggleGCheck(g.id)}
          onClick={(e) => e.stopPropagation()}
          className="h-4 w-4 accent-primary-600 cursor-pointer"
          aria-label={`เลือกผู้ค้ำ ${g.name || g.code}`}
        />
      ),
    },
    {
      key: "seq",
      header: "ลำดับ",
      width: "44px",
      align: "center" as const,
      render: (_: SalesInstallmentGuarantor, index?: number) => (
        <span className="text-xs font-medium text-gray-500">{(index ?? 0) + 1}</span>
      ),
    },
    {
      key: "code",
      header: (<><span className="text-red-400">*</span> รหัสผู้ค้า</>),
      width: "140px",
      render: (g: SalesInstallmentGuarantor) => (
        <input
          type="text"
          value={g.code ?? ""}
          onChange={(e) => updateGuarantor(g.id, "code", e.target.value)}
          onClick={(e) => e.stopPropagation()}
          placeholder="รหัส"
          className={INST_INLINE_INPUT}
        />
      ),
    },
    {
      key: "name",
      header: "ชื่อผู้ค้า",
      render: (g: SalesInstallmentGuarantor) => (
        <input
          type="text"
          value={g.name ?? ""}
          onChange={(e) => updateGuarantor(g.id, "name", e.target.value)}
          onClick={(e) => e.stopPropagation()}
          placeholder="ชื่อ-นามสกุล"
          className={INST_INLINE_INPUT}
        />
      ),
    },
    {
      key: "relation",
      header: (<><span className="text-red-400">*</span> ความสัมพันธ์</>),
      width: "150px",
      render: (g: SalesInstallmentGuarantor) => (
        <input
          type="text"
          value={g.relation ?? ""}
          onChange={(e) => updateGuarantor(g.id, "relation", e.target.value)}
          onClick={(e) => e.stopPropagation()}
          placeholder="ความสัมพันธ์"
          className={INST_INLINE_INPUT}
        />
      ),
    },
  ], [guarantors, checkedGIds, allGChecked, updateGuarantor, toggleAllG, toggleGCheck]);

  const {
    visibleColumns: visibleGuarantorColumns,
    handleColumnOrderChange: handleGuarantorColumnOrderChange,
    columnPickerProps: guarantorColumnPickerProps,
  } = useStockTableColumns(guarantorColumnDefs, {
    allKeys: GUARANTOR_ALL_COLUMN_KEYS,
    defaultVisibleKeys: GUARANTOR_ALL_COLUMN_KEYS,
    pinnedKeys: ["checkbox"],
    storageKey: "sales.installment.guarantors.columns",
    persistenceEnabled: rememberGuarantorPreferences.enabled,
  });

  const collateralColumnDefs = useMemo(() => [
    {
      key: "checkbox",
      header: (
        <input
          type="checkbox"
          checked={allCChecked}
          disabled={collaterals.length === 0}
          onChange={toggleAllC}
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
          className="h-4 w-4 accent-primary-600 cursor-pointer disabled:cursor-not-allowed"
          aria-label="เลือกหลักทรัพย์ทั้งหมด"
        />
      ),
      width: "40px",
      align: "center" as const,
      render: (c: SalesInstallmentCollateral) => (
        <input
          type="checkbox"
          checked={checkedCIds.includes(c.id)}
          onChange={() => toggleCCheck(c.id)}
          onClick={(e) => e.stopPropagation()}
          className="h-4 w-4 accent-primary-600 cursor-pointer"
          aria-label={`เลือกหลักทรัพย์ ${c.detail || c.code}`}
        />
      ),
    },
    {
      key: "seq",
      header: "ลำดับ",
      width: "44px",
      align: "center" as const,
      render: (_: SalesInstallmentCollateral, index?: number) => (
        <span className="text-xs font-medium text-gray-500">{(index ?? 0) + 1}</span>
      ),
    },
    {
      key: "code",
      header: (<><span className="text-red-400">*</span> รหัสหลักทรัพย์</>),
      width: "140px",
      render: (c: SalesInstallmentCollateral) => (
        <input
          type="text"
          value={c.code ?? ""}
          onChange={(e) => updateCollateral(c.id, "code", e.target.value)}
          onClick={(e) => e.stopPropagation()}
          placeholder="รหัส"
          className={INST_INLINE_INPUT}
        />
      ),
    },
    {
      key: "detail",
      header: "รายละเอียด",
      render: (c: SalesInstallmentCollateral) => (
        <input
          type="text"
          value={c.detail ?? ""}
          onChange={(e) => updateCollateral(c.id, "detail", e.target.value)}
          onClick={(e) => e.stopPropagation()}
          placeholder="รายละเอียด"
          className={INST_INLINE_INPUT}
        />
      ),
    },
    {
      key: "note",
      header: (<><span className="text-red-400">*</span> หมายเหตุ</>),
      width: "150px",
      render: (c: SalesInstallmentCollateral) => (
        <input
          type="text"
          value={c.note ?? ""}
          onChange={(e) => updateCollateral(c.id, "note", e.target.value)}
          onClick={(e) => e.stopPropagation()}
          placeholder="หมายเหตุ"
          className={INST_INLINE_INPUT}
        />
      ),
    },
  ], [collaterals, checkedCIds, allCChecked, updateCollateral, toggleAllC, toggleCCheck]);

  const {
    visibleColumns: visibleCollateralColumns,
    handleColumnOrderChange: handleCollateralColumnOrderChange,
    columnPickerProps: collateralColumnPickerProps,
  } = useStockTableColumns(collateralColumnDefs, {
    allKeys: COLLATERAL_ALL_COLUMN_KEYS,
    defaultVisibleKeys: COLLATERAL_ALL_COLUMN_KEYS,
    pinnedKeys: ["checkbox"],
    storageKey: "sales.installment.collaterals.columns",
    persistenceEnabled: rememberCollateralPreferences.enabled,
  });

  return (
    <div className="pb-6 mb-6 space-y-4">
      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <SectionLabel>ผู้ค้ำประกัน</SectionLabel>
            <FilterPanel
              variant="inline"
              searchTerm={guarantorFilterText}
              onSearchChange={setGuarantorFilterText}
              searchPlaceholder="ค้นหา รหัส, ชื่อผู้ค้ำ..."
              dateFrom=""
              dateTo=""
              onDateFromChange={() => undefined}
              onDateToChange={() => undefined}
              showDateInToolbar={false}
              checkboxSections={[]}
              onReset={() => setGuarantorFilterText("")}
              dropdownId="installment-guarantors-filter-dropdown"
              rememberOptions={{
                enabled: rememberGuarantorPreferences.enabled,
                onChange: rememberGuarantorPreferences.setEnabled,
                label: "จำค่าคอลัมน์ของหน้านี้",
              }}
              extraActions={
                <>
                  <ColumnPicker
                    {...guarantorColumnPickerProps}
                    rememberOptions={{
                      enabled: rememberGuarantorPreferences.enabled,
                      onChange: rememberGuarantorPreferences.setEnabled,
                      label: "จำค่าคอลัมน์ของหน้านี้",
                    }}
                  />
                  <button
                    type="button"
                    disabled={!canOpenAddress}
                    onClick={() => setModal?.("guarantorAddress", true)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-gray-300 bg-white text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <TbMapPin className="h-3.5 w-3.5" /> ที่อยู่ผู้ค้ำ
                  </button>
                  <button
                    type="button"
                    onClick={addGuarantor}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-primary-600 text-xs font-bold text-white hover:bg-primary-700 transition-colors"
                  >
                    <FaPlus className="h-3 w-3" /> เพิ่มผู้ค้ำ
                  </button>
                </>
              }
            />
          </div>

          {checkedGIds.length > 0 && (
            <div className="flex items-center justify-between gap-3 bg-primary-50 border border-primary-100 rounded-lg px-3 py-2 text-sm">
              <span className="font-bold text-primary-700">เลือกอยู่ {checkedGIds.length} รายการ</span>
              <button
                type="button"
                onClick={handleRemoveGuarantors}
                className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-red-200 bg-white text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
              >
                <FaTrash className="h-3 w-3" /> ลบที่เลือก
              </button>
            </div>
          )}

          <div className="overflow-hidden rounded-lg border border-slate-200">
            <HistoryTable
              data={filteredGuarantors}
              visibleColumns={visibleGuarantorColumns}
              onColumnOrderChange={handleGuarantorColumnOrderChange}
              nonSortableKeys={GUARANTOR_ALL_COLUMN_KEYS}
              onRowClick={(g: SalesInstallmentGuarantor) => setSelectedG(g.id)}
              rowClassName={(g: SalesInstallmentGuarantor) =>
                selectedG === g.id || checkedGIds.includes(g.id) ? "bg-primary-50/50" : ""
              }
              emptyMessage={
                <span className="text-sm text-gray-300">
                  ยังไม่มีข้อมูล — กด <span className="font-bold text-accent-400">เพิ่มผู้ค้ำ</span> เพื่อเพิ่มผู้ค้ำประกัน
                </span>
              }
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <SectionLabel>หลักทรัพย์</SectionLabel>
            <FilterPanel
              variant="inline"
              searchTerm={collateralFilterText}
              onSearchChange={setCollateralFilterText}
              searchPlaceholder="ค้นหา รหัส, รายละเอียด..."
              dateFrom=""
              dateTo=""
              onDateFromChange={() => undefined}
              onDateToChange={() => undefined}
              showDateInToolbar={false}
              checkboxSections={[]}
              onReset={() => setCollateralFilterText("")}
              dropdownId="installment-collaterals-filter-dropdown"
              rememberOptions={{
                enabled: rememberCollateralPreferences.enabled,
                onChange: rememberCollateralPreferences.setEnabled,
                label: "จำค่าคอลัมน์ของหน้านี้",
              }}
              extraActions={
                <>
                  <ColumnPicker
                    {...collateralColumnPickerProps}
                    rememberOptions={{
                      enabled: rememberCollateralPreferences.enabled,
                      onChange: rememberCollateralPreferences.setEnabled,
                      label: "จำค่าคอลัมน์ของหน้านี้",
                    }}
                  />
                  <button
                    type="button"
                    onClick={addCollateral}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-primary-600 text-xs font-bold text-white hover:bg-primary-700 transition-colors"
                  >
                    <FaPlus className="h-3 w-3" /> เพิ่มหลักทรัพย์
                  </button>
                </>
              }
            />
          </div>

          {checkedCIds.length > 0 && (
            <div className="flex items-center justify-between gap-3 bg-primary-50 border border-primary-100 rounded-lg px-3 py-2 text-sm">
              <span className="font-bold text-primary-700">เลือกอยู่ {checkedCIds.length} รายการ</span>
              <button
                type="button"
                onClick={handleRemoveCollaterals}
                className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-red-200 bg-white text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
              >
                <FaTrash className="h-3 w-3" /> ลบที่เลือก
              </button>
            </div>
          )}

          <div className="overflow-hidden rounded-lg border border-slate-200">
            <HistoryTable
              data={filteredCollaterals}
              visibleColumns={visibleCollateralColumns}
              onColumnOrderChange={handleCollateralColumnOrderChange}
              nonSortableKeys={COLLATERAL_ALL_COLUMN_KEYS}
              onRowClick={(c: SalesInstallmentCollateral) => setSelectedC(c.id)}
              rowClassName={(c: SalesInstallmentCollateral) =>
                selectedC === c.id || checkedCIds.includes(c.id) ? "bg-primary-50/50" : ""
              }
              emptyMessage={
                <span className="text-sm text-gray-300">
                  ยังไม่มีข้อมูล — กด <span className="font-bold text-accent-400">เพิ่มหลักทรัพย์</span> เพื่อเพิ่มหลักทรัพย์
                </span>
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};
