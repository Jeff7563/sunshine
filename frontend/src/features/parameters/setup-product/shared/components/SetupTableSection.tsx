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
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Section header with search */}
      <div className="p-6 border-b border-gray-50 flex items-center justify-between gap-4">
        <h3 className="font-bold flex items-center gap-2 text-gray-700">
          <FaListUl className="text-orangeUKH w-4 h-4" />
          รายการข้อมูลที่บันทึกแล้ว
        </h3>
        <div className="w-80">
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
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
            {tableHeader}
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {isEmpty ? (
              <tr>
                <td colSpan={colSpan} className="px-6 py-8 text-center text-gray-400">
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
