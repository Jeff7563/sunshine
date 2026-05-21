import React from 'react';
import { FaListUl } from 'react-icons/fa6';
import SearchFilter from '../../../shared/components/SearchFilter';
import { Pagination } from '../../../../../shared';

// Matches the return type of usePagination (only the fields we need)
interface PaginationState {
  pagedItems: unknown[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startItem: number;
  endItem: number;
  pageNumbers: number[];
  setCurrentPage: (page: number) => void;
  goPrev: () => void;
  goNext: () => void;
}

interface SetupTableSectionProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  /** Pass the full pagination object from useSetupCrud / usePagination */
  pagination: PaginationState;
  /** Number of <th> columns — used for the colspan on the empty-state row */
  colSpan: number;
  /** <tr> elements for <thead> */
  tableHeader: React.ReactNode;
  /** <tr> elements for <tbody> — only rendered when pagedItems is non-empty */
  children: React.ReactNode;
}

const SetupTableSection = ({
  searchTerm,
  onSearchChange,
  searchPlaceholder,
  pagination,
  colSpan,
  tableHeader,
  children,
}: SetupTableSectionProps) => {
  const isEmpty = pagination.pagedItems.length === 0;

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Dark title bar — title left / item count right */}
      <div className="bg-gray-950 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
          <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <FaListUl className="text-orange-400 w-3.5 h-3.5" />
            รายการข้อมูลที่บันทึกแล้ว
          </h3>
        </div>
        <span className="text-white text-xs font-bold">
          {pagination.totalItems} รายการ
        </span>
      </div>

      {/* Search bar — light strip below dark header */}
      <div className="px-6 py-3 bg-orange-50/20 border-b border-orange-100 flex items-center justify-end">
        <div className="w-72">
          <SearchFilter
            value={searchTerm}
            onChange={onSearchChange}
            placeholder={searchPlaceholder}
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-100">
            {tableHeader}
          </thead>
          <tbody className="divide-y divide-gray-50 text-sm">
            {isEmpty ? (
              <tr>
                <td colSpan={colSpan} className="px-6 py-12 text-center text-gray-400 font-medium">
                  {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        startItem={pagination.startItem}
        endItem={pagination.endItem}
        pageNumbers={pagination.pageNumbers}
        onPageChange={pagination.setCurrentPage}
        onPrev={pagination.goPrev}
        onNext={pagination.goNext}
      />
    </section>
  );
};

export default SetupTableSection;
