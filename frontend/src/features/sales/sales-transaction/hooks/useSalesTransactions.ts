import { useState, useEffect, useMemo } from 'react';
import { TbCash, TbBuildingStore, TbBuildingArch, TbUsers } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import type {
  SalesTransaction,
  SalesCategoryFilter,
  SalesCategoryData,
} from '../types';
import { mockTransactions } from '../mocks/mockTransactions';

// ─── Category Helpers ─────────────────────────────────────────────────────────────
const categoryDefinitions: SalesCategoryData[] = [
  {
    key: 'cash',
    label: 'ขายสด',
    label_en: 'Cash Sales',
    icon: TbCash,
    count: 0,
    color: 'orange',
  },
  {
    key: 'in_house',
    label: 'ขายผ่อนร้าน',
    label_en: 'In-House Hire Purchase',
    icon: TbBuildingStore,
    count: 0,
    color: 'blue',
  },
  {
    key: 'finance',
    label: 'ขายผ่านไฟแนนซ์',
    label_en: 'Finance Sales',
    icon: TbBuildingArch,
    count: 0,
    color: 'emerald',
  },
  {
    key: 'wholesale',
    label: 'ขายส่งเอเยนต์',
    label_en: 'Wholesale/Agent Sales',
    icon: TbUsers,
    count: 0,
    color: 'purple',
  },
];

const getSalesTypeFromFilter = (filter: SalesCategoryFilter): string | null => {
  const mapping: Record<SalesCategoryFilter, string | null> = {
    all: null,
    cash: 'cash',
    in_house: 'in_house_hire_purchase',
    finance: 'finance',
    wholesale: 'wholesale_agent',
  };
  return mapping[filter];
};

export interface DateFilter {
  mode: 'all' | 'range' | 'lt' | 'gt';
  from?: string;
  to?: string;
}

export interface UseSalesTransactionsResult {
  // State
  categoryFilter: SalesCategoryFilter;
  setCategoryFilter: (filter: SalesCategoryFilter) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  dateFilter: DateFilter;
  setDateFilter: (filter: DateFilter) => void;

  // Computed values
  categories: SalesCategoryData[];
  filteredTransactions: SalesTransaction[];
  paginatedTransactions: SalesTransaction[];
}

/**
 * Custom hook for managing sales transactions state and filtering logic
 */
export const useSalesTransactions = (
  initialPageSize: number = 10
): UseSalesTransactionsResult => {
  const [categoryFilter, setCategoryFilter] = useState<SalesCategoryFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [dateFilter, setDateFilter] = useState<DateFilter>({
    mode: 'all',
  });

  // Compute category counts based on current transactions
  const categories = useMemo(() => {
    return categoryDefinitions.map((cat) => ({
      ...cat,
      count:
        cat.key === 'all'
          ? mockTransactions.length
          : mockTransactions.filter((t) => t.sales_type === getSalesTypeFromFilter(cat.key)).length,
    }));
  }, []);

  // Filter transactions based on category, search, and date
  const filteredTransactions = useMemo(() => {
    return mockTransactions.filter((t) => {
      // Category filter
      const matchesCategory =
        categoryFilter === 'all' || t.sales_type === getSalesTypeFromFilter(categoryFilter);

      // Search filter
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        t.invoice_no.toLowerCase().includes(searchLower) ||
        t.crm.customer_name.toLowerCase().includes(searchLower) ||
        t.vehicle.chassis_no.toLowerCase().includes(searchLower);

      // Date filter
      const matchesDateRange = () => {
        if (dateFilter.mode === 'all' || (!dateFilter.from && !dateFilter.to)) return true;

        const transactionDate = new Date(t.transaction_datetime).getTime();
        const startDate = dateFilter.from ? new Date(dateFilter.from).getTime() : null;
        const endDate = dateFilter.to ? new Date(dateFilter.to).getTime() : null;

        if (startDate && transactionDate < startDate) return false;
        if (endDate && transactionDate > endDate) return false;

        return true;
      };

      return matchesCategory && matchesSearch && matchesDateRange();
    });
  }, [categoryFilter, searchTerm, dateFilter]);

  // Show warning if no results
  useEffect(() => {
    if (mockTransactions.length > 0 && filteredTransactions.length === 0) {
      Alert.warning(
        'ไม่พบข้อมูล',
        'ไม่พบรายการที่ตรงกับเงื่อนไขการค้นหา กรุณาลองเปลี่ยนเงื่อนไข'
      );
    }
  }, [filteredTransactions]);

  // Paginate transactions
  const paginatedTransactions = useMemo(() => {
    return filteredTransactions.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize
    );
  }, [filteredTransactions, currentPage, pageSize]);

  return {
    // State
    categoryFilter,
    setCategoryFilter,
    searchTerm,
    setSearchTerm,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    dateFilter,
    setDateFilter,
    // Computed
    categories,
    filteredTransactions,
    paginatedTransactions,
  };
};
