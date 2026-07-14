//// LookupModal — หน้าต่าง popup ค้นหาและเลือกข้อมูลจากตาราง
//// หน้าที่: แสดงตาราง + ค้นหา + sort + pagination → คืนค่าแถวผ่าน onSelect(row)
//// เป็น primitive ที่ LookupInput ใช้ภายใน และที่ parent เปิดเองเมื่อใช้คู่กับ LookupField
//// ต่างจาก LookupField/LookupInput: นี่เป็นแต่ modal ไม่มีช่องกรอกบนฟอร์ม

import { SectionTitle, BodyText } from "../data-display/Typography";
import { useState, useMemo, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  FaMagnifyingGlass,
  FaXmark,
  FaSort,
  FaSortUp,
  FaSortDown,
} from "react-icons/fa6";
import { TbMaximize, TbMinimize } from "react-icons/tb";
import { TbFolder } from "react-icons/tb";
import { GoArrowDown } from "react-icons/go";

export interface LookupColumn {
  key: string;
  label: string;
  width?: string;
}

export interface LookupModalProps {
  open: boolean;
  title: string;
  columns: LookupColumn[];

  data: any[];

  onSelect: (row: any) => void;
  onClose: () => void;
  /** lazy mode: ไม่แสดงข้อมูลจนกว่าจะกดค้นหา (ป้องกัน data overload) */
  lazy?: boolean;
  /** row id ที่ต้องการ highlight เมื่อเปิด modal */
  selectedRowId?: number | string | null;
  /** เลือกจากการคลิกแถวครั้งเดียวแล้วปิด modal ทันที */
  selectOnRowClick?: boolean;
  /** Custom UI for advanced filtering rendered above the table */
  advancedFilters?: React.ReactNode;
  /** Custom actions rendered in the header */
  headerActions?: React.ReactNode;
}

const PAGE_SIZE = 10;

const LookupModal = ({
  open,
  title,
  columns = [],
  data = [],
  onSelect,
  onClose,
  lazy = false,
  selectedRowId = null,
  selectOnRowClick = false,
  advancedFilters,
  headerActions,
}: LookupModalProps) => {
  const [searchColumn, setSearchColumn] = useState(columns[0]?.key ?? "");
  const [searchText, setSearchText] = useState("");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: "asc" | "desc";
  } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const firstColumnKey = columns[0]?.key ?? "";
  useEffect(() => {
    if (open) {
      setSearchText("");
      setSearchColumn(firstColumnKey);
      setHasSearched(false);
      setCurrentPage(1);
      setSortConfig(null);
      setIsFullscreen(false);
      setTimeout(() => searchRef.current?.focus(), 100);
    }
  }, [open, firstColumnKey]);

  const filtered = useMemo(() => {
    if (lazy && !hasSearched) return [];
    if (!data) return [];

    let result = [...data];
    if (searchText) {
      result = result.filter((row) => {
        if (!row) return false;
        const val = String(row[searchColumn] ?? "").toLowerCase();
        return val.includes(searchText.toLowerCase());
      });
    }

    const currentSort = sortConfig;
    if (currentSort) {
      result.sort((a, b) => {
        if (!a || !b) return 0;
        const aVal = String(a[currentSort.key] ?? "").toLowerCase();
        const bVal = String(b[currentSort.key] ?? "").toLowerCase();
        if (aVal < bVal) return currentSort.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return currentSort.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchColumn, searchText, lazy, hasSearched, sortConfig]);

  // Pagination
  const totalItems = (filtered || []).length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  useEffect(() => {
    if (!open) return;
    if (selectedRowId === null || selectedRowId === undefined) {
      setSelectedIdx(null);
      return;
    }

    const nextIdx = paginatedData.findIndex((row) => {
      if (!row) return false;
      // Defensive ID check
      const id =
        row.id || row.province_id || row.ProvinceID || row.og_branch_id;
      return String(id ?? "") === String(selectedRowId);
    });
    setSelectedIdx(nextIdx >= 0 ? nextIdx : null);
  }, [open, paginatedData, selectedRowId]);

  const handleSearch = () => {
    setHasSearched(true);
    setSelectedIdx(null);
    setCurrentPage(1);
  };

  const handleSort = (key: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig?.key === key && sortConfig?.direction === "asc") {
      direction = "desc";
    } else if (sortConfig?.key === key && sortConfig?.direction === "desc") {
      setSortConfig(null);
      return;
    }
    setSortConfig({ key, direction });
  };

  const handleConfirm = () => {
    if (selectedIdx !== null && paginatedData[selectedIdx]) {
      onSelect(paginatedData[selectedIdx]);
    }
    onClose();
  };

  const handleRowDoubleClick = (idx: number) => {
    const row = paginatedData[idx];
    if (row) {
      onSelect(row);
      onClose();
    }
  };

  const handleRowClick = (idx: number) => {
    setSelectedIdx(idx);
    if (selectOnRowClick && paginatedData[idx]) {
      onSelect(paginatedData[idx]);
      onClose();
    }
  };

  if (!open) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center ${isFullscreen ? "p-0" : "p-4"}`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={`relative z-10 w-full bg-white shadow-xl border border-slate-200 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 ${
          isFullscreen
            ? "h-full max-h-none max-w-none rounded-none"
            : "max-w-[1200px] rounded-2xl max-h-[90vh]"
        }`}
      >
        {/* Header */}
        <div className="bg-white px-6 py-4 flex items-center justify-between border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary-50 rounded-xl border border-primary-100/50 text-primary-500">
              <TbFolder size={24} />
            </div>
            <div>
              <SectionTitle
                as="h3"
                className="text-lg font-bold text-slate-800 tracking-tight"
              >
                {title}
              </SectionTitle>
              <BodyText className="text-[13px] font-semibold text-slate-500 mt-0.5">
                ค้นหาและเลือกข้อมูลที่ต้องการ
              </BodyText>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {headerActions}
            <button
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
              aria-label={isFullscreen ? "ออกจากโหมดเต็มจอ" : "ขยายเต็มจอ"}
            >
              {isFullscreen ? (
                <TbMinimize size={18} />
              ) : (
                <TbMaximize size={18} />
              )}
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <FaXmark size={18} />
            </button>
          </div>
        </div>

        {/* Advanced Filters */}
        {advancedFilters && (
          <div className="bg-slate-50/50 border-b border-slate-200">
            {advancedFilters}
          </div>
        )}

        {/* Search Bar */}
        <div className="p-5 bg-white border-b border-slate-100 flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 h-[42px]">
            <span className="text-[13px] font-bold text-slate-500 whitespace-nowrap">
              ค้นหาจาก
            </span>
            <select
              value={searchColumn}
              onChange={(e) => {
                setSearchColumn(e.target.value);
                setSearchText("");
                setSelectedIdx(null);
              }}
              className="bg-transparent border-none text-[13px] font-normal text-slate-700 outline-none cursor-pointer pr-2 focus:ring-0"
            >
              {columns.map((col) => (
                <option key={col.key} value={col.key}>
                  {col.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 relative">
            <FaMagnifyingGlass
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              size={15}
            />
            <input
              ref={searchRef}
              type="text"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setSelectedIdx(null);
              }}
              placeholder="พิมพ์คำค้นหา..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-[13px] font-normal text-slate-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 outline-none transition-all h-[42px]"
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <button
            onClick={handleSearch}
            className={`px-6 h-[42px] rounded-xl text-[13px] font-bold flex items-center gap-2 transition-all ${
              searchText.trim()
                ? "bg-primary-500 text-white hover:bg-primary-600 shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:border-primary-500 hover:text-primary-500"
            }`}
          >
            <FaMagnifyingGlass size={14} /> ค้นหา
          </button>
        </div>

        {/* Table — lookup-modal-table ชดเชย global th { text-align:center } ใน index.css ให้หัวคอลัมน์ชิดซ้ายตรงกับ td */}
        <div className="flex-1 overflow-auto custom-scrollbar bg-slate-50/30">
          <table className="lookup-modal-table w-full table-fixed text-left border-collapse">
            <thead className="sticky top-0 z-20">
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-3 w-16 text-center">
                  <BodyText
                    as="span"
                    className="text-xs font-medium text-slate-500 uppercase tracking-widest"
                  >
                    ลำดับ
                  </BodyText>
                </th>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`lookup-modal-col px-6 py-3 cursor-pointer whitespace-nowrap hover:bg-slate-100 transition-colors select-none ${searchColumn === col.key ? "text-primary-600" : ""}`}
                    style={col.width ? { width: col.width } : undefined}
                    onClick={() => handleSort(col.key)}
                  >
                    <div className="flex items-center gap-1.5 justify-start">
                      <BodyText
                        as="span"
                        className="text-xs font-medium text-slate-500 uppercase tracking-widest"
                      >
                        {col.label}
                      </BodyText>
                      <span className="text-slate-400 flex flex-col justify-center text-[10px]">
                        {sortConfig?.key !== col.key && (
                          <FaSort className="opacity-30" />
                        )}
                        {sortConfig?.key === col.key &&
                          sortConfig.direction === "asc" && (
                            <FaSortUp className="text-primary-500" />
                          )}
                        {sortConfig?.key === col.key &&
                          sortConfig.direction === "desc" && (
                            <FaSortDown className="text-primary-500" />
                          )}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {lazy && !hasSearched && (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="px-6 py-20 text-center"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <div className="p-4 bg-slate-50 text-slate-300 rounded-full border border-slate-100">
                        <FaMagnifyingGlass size={28} />
                      </div>
                      <BodyText className="text-slate-400 font-semibold text-[13px]">
                        พิมพ์คำค้นหาแล้วกดปุ่ม "ค้นหา"
                      </BodyText>
                    </div>
                  </td>
                </tr>
              )}
              {(!lazy || hasSearched) && paginatedData.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="px-6 py-20 text-center text-[13px] text-slate-400 font-medium"
                  >
                    ไม่พบข้อมูลที่ค้นหา
                  </td>
                </tr>
              )}
              {(!lazy || hasSearched) &&
                paginatedData.length > 0 &&
                paginatedData.map((row, idx) => {
                  if (!row) return null;
                  const firstColumn = columns[0];
                  const uniqueKey = firstColumn
                    ? String(row[firstColumn.key] || idx) + "-" + idx
                    : `row-${idx}`;
                  return (
                    <tr
                      key={uniqueKey}
                      onClick={() => handleRowClick(idx)}
                      onDoubleClick={() => handleRowDoubleClick(idx)}
                      className={`group cursor-pointer transition-colors ${
                        selectedIdx === idx
                          ? "bg-primary-50/60"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="px-6 py-3.5 text-[13px] text-slate-400 font-semibold text-center tabular-nums whitespace-nowrap">
                        {(safePage - 1) * PAGE_SIZE + idx + 1}
                      </td>
                      {columns.map((col) => (
                        /* 🟢 แก้ไขเสร็จสมบูรณ์: เปลี่ยนจาก th เป็น td และดึงข้อมูลฟิลด์ขึ้นมาแสดงอย่างถูกต้องตามมาตรฐาน HTML */
                        <td
                          key={col.key}
                          className={`px-6 py-3.5 text-[13px] font-semibold whitespace-nowrap ${
                            searchColumn === col.key
                              ? "text-primary-600"
                              : "text-slate-700"
                          }`}
                        >
                          {String(row[col.key] ?? "")}
                        </td>
                      ))}
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between shrink-0 bg-slate-50/50">
          <div className="flex items-center gap-6">
            <span className="text-slate-500 font-semibold text-[13px]">
              {totalItems} รายการ{" "}
              {(() => {
                if (selectedIdx !== null)
                  return `— เลือกรายการที่ ${(safePage - 1) * PAGE_SIZE + selectedIdx + 1}`;
                return selectOnRowClick
                  ? "— คลิกเพื่อเลือก"
                  : "— ดับเบิลคลิกเพื่อเลือก";
              })()}
            </span>

            {totalPages > 1 && (
              <div className="flex items-center gap-1 ml-4 bg-white border border-slate-200 rounded-lg p-0.5 shadow-sm">
                <button
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1));
                    setSelectedIdx(null);
                  }}
                  disabled={safePage <= 1}
                  className="w-7 h-7 flex items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-primary-500 disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <GoArrowDown className="rotate-180" size={10} />
                </button>
                <span className="text-[12px] font-bold text-slate-700 min-w-[3rem] text-center">
                  {safePage} / {totalPages}
                </span>
                <button
                  onClick={() => {
                    setCurrentPage((p) => Math.min(totalPages, p + 1));
                    setSelectedIdx(null);
                  }}
                  disabled={safePage >= totalPages}
                  className="w-7 h-7 flex items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-primary-500 disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <GoArrowDown size={10} />
                </button>
              </div>
            )}
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={onClose}
              className="px-5 py-2 text-[13px] font-bold text-slate-500 hover:bg-slate-200/50 hover:text-slate-700 rounded-xl transition-colors"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleConfirm}
              disabled={selectedIdx === null}
              className={`px-8 py-2 rounded-xl text-[13px] font-bold transition-all shadow-sm ${
                selectedIdx === null
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                  : "bg-primary-500 text-white hover:bg-primary-600"
              }`}
            >
              ตกลง
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default LookupModal;
