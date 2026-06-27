import { useMemo } from 'react';
import type { StockReceiveItem } from '../types';
import type { DateFilterValue } from '@/components/data-display';

interface UseReceiveFiltersProps {
  items: StockReceiveItem[];
  searchTerm: string;
  statusFilter: 'all' | 'received' | 'pending' | 'cancelled';
  dateFilterVal: DateFilterValue;
}

export const useReceiveFilters = ({
  items,
  searchTerm,
  statusFilter,
  dateFilterVal
}: UseReceiveFiltersProps) => {
  const filteredItems = useMemo(() => {
    return items.filter(i => {
      const rId = i.receive_id || '';
      const sId = i.supplier_id || '';
      const cName = i.creditor_name || '';
      const dNo = i.delivery_no || '';
      
      const matchesSearch = rId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dNo.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || i.status === statusFilter;
      
      let matchesDate = true;
      if (i.receive_date) {
        const rDate = i.receive_date.split('T')[0] ?? '';
        if (dateFilterVal.mode === 'range') {
          if (dateFilterVal.from) {
            matchesDate = matchesDate && rDate >= dateFilterVal.from;
          }
          if (dateFilterVal.to) {
            matchesDate = matchesDate && rDate <= dateFilterVal.to;
          }
        } else if (dateFilterVal.mode === 'lt') {
          if (dateFilterVal.value) {
            matchesDate = matchesDate && rDate < dateFilterVal.value;
          }
        } else if (dateFilterVal.mode === 'gt') {
          if (dateFilterVal.value) {
            matchesDate = matchesDate && rDate > dateFilterVal.value;
          }
        }
      }
      
      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [items, searchTerm, statusFilter, dateFilterVal]);

  return { filteredItems };
};
