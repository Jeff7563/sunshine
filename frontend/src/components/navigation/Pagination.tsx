//// Pagination Component
//// ใช้สำหรับควบคุมการแบ่งหน้าของข้อมูลในตารางหรือรายการ
//// โดยสามารถเปลี่ยนหน้า เลือกจำนวนข้อมูลต่อหน้า และแสดงช่วงข้อมูลปัจจุบันได้

import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";

export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  extraLeftContent?: React.ReactNode;
}

const Pagination = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
  extraLeftContent,
}: PaginationProps) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  // Generate page numbers to display
  const getPageNumbers = (): (number | "dots")[] => {
    const pages: (number | "dots")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("dots");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push("dots");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/30">
      {/* Left: Page size selector + item count */}
      <div className="flex items-center gap-4 text-sm text-gray-500">
        {extraLeftContent && (
          <div className="flex-shrink-0">{extraLeftContent}</div>
        )}
        {onPageSizeChange && (
          <div className="flex items-center gap-2">
            <span>แสดง</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="px-2 py-1 rounded-lg border border-gray-200 text-sm bg-white cursor-pointer focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span>รายการ</span>
          </div>
        )}
        <span>
          {totalItems === 0
            ? "ไม่มีข้อมูล"
            : `แสดง ${startItem}-${endItem} จาก ${totalItems} รายการ`}
        </span>
      </div>

      {/* Right: Page navigation */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <FaChevronLeft className="w-3 h-3" />
        </button>

        {getPageNumbers().map((page, idx) =>
          page === "dots" ? (
            <span
              key={`dots-${idx}`}
              className="w-8 h-8 flex items-center justify-center text-gray-400 text-sm"
            >
              ...
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold transition-all ${
                currentPage === page
                  ? "bg-primary-500 text-white shadow-lg shadow-primary-200 rounded-xl"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              {page}
            </button>
          ),
        )}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <FaChevronRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
export { Pagination };
