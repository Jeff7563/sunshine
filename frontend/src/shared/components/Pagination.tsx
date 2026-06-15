import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startItem: number;
  endItem: number;
  pageNumbers: number[];
  onPageChange: (page: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  startItem,
  endItem,
  pageNumbers,
  onPageChange,
  onPrev,
  onNext,
}: PaginationProps) => {
  return (
    <div className="p-6 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
      <p>
        แสดง {startItem} ถึง {endItem} จากทั้งหมด {totalItems} รายการ
      </p>
      <div className="flex gap-2">
        <button
          onClick={onPrev}
          disabled={currentPage === 1}
          className={`w-8 h-8 rounded border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50 ${
            currentPage === 1 ? 'cursor-not-allowed text-gray-300' : 'text-gray-600'
          }`}
        >
          <FaChevronLeft className="w-3 h-3" />
        </button>
        {pageNumbers.map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-8 h-8 rounded flex items-center justify-center font-bold ${
              page === currentPage
                ? 'bg-primary-500 text-white'
                : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {page}
          </button>
        ))}
        <button
          onClick={onNext}
          disabled={currentPage === totalPages}
          className={`w-8 h-8 rounded border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50 ${
            currentPage === totalPages ? 'cursor-not-allowed text-gray-300' : 'text-gray-600'
          }`}
        >
          <FaChevronRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
