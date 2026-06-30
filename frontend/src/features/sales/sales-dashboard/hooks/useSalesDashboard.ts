import { useEffect, useMemo, useState } from 'react';
import { fetchSalesDashboardCases, cancelSalesDashboardCase, updateOpenForSaleStatus } from '../service';
import { useSalesDashboardStore } from '../store';
import type { SalesDashboardCase } from '../types';

export const useSalesDashboard = (filterFn?: (item: SalesDashboardCase) => boolean) => {
  const { filters } = useSalesDashboardStore();
  const [cases, setCases] = useState<SalesDashboardCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        let result = await fetchSalesDashboardCases(filters);
        if (filterFn) {
          result = result.filter(filterFn);
        }
        if (isMounted) setCases(result);
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load sales dashboard cases');
          setCases([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [filters, filterFn]);

  const summary = useMemo(
    () => ({
      total: cases.length,
      opened: cases.filter((item) => item.openForSale).length,
      cancelled: cases.filter((item) => item.status === 'cancelled').length,
      booking: cases.filter((item) => item.documentType === 'บันทึกการจอง').length,
    }),
    [cases],
  );

  const refresh = async () => {
    try {
      setLoading(true);
      let result = await fetchSalesDashboardCases(filters);
      if (filterFn) {
        result = result.filter(filterFn);
      }
      setCases(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh sales dashboard cases');
    } finally {
      setLoading(false);
    }
  };

  const cancelCase = async (id: number) => {
    await cancelSalesDashboardCase(id);
    setCases((current) => current.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item)));
  };

  const toggleOpenForSale = async (id: number) => {
    const target = cases.find((item) => item.id === id);
    if (!target) return;
    await updateOpenForSaleStatus(id, !target.openForSale);
    setCases((current) => current.map((item) => (item.id === id ? { ...item, openForSale: !item.openForSale } : item)));
  };

  return {
    cases,
    loading,
    error,
    summary,
    refresh,
    cancelCase,
    toggleOpenForSale,
  };
};
