import { useState, useMemo, useCallback } from 'react';
import type { ReactNode } from 'react';

export type StockTableColumnDef<T> = {
  key: string;
  header: ReactNode;
  render: (row: T, index?: number) => ReactNode;
  /** Defaults to true except for pinned keys like `tools` */
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  width?: string;
};

export type UseStockTableColumnsOptions = {
  allKeys: string[];
  defaultVisibleKeys: string[];
  /** Always shown; hidden from column picker (e.g. `tools`) */
  pinnedKeys?: string[];
};

export function useStockTableColumns<T>(
  columnDefs: StockTableColumnDef<T>[],
  { allKeys, defaultVisibleKeys, pinnedKeys = ['tools'] }: UseStockTableColumnsOptions,
) {
  const [visibleKeys, setVisibleKeys] = useState<string[]>([...defaultVisibleKeys]);
  const [columnOrder, setColumnOrder] = useState<string[]>([...allKeys]);

  const columnDefMap = useMemo(
    () => Object.fromEntries(columnDefs.map((c) => [c.key, c])),
    [columnDefs],
  );

  const visibleColumns = useMemo(() => {
    const visibleSet = new Set(visibleKeys);
    return columnOrder
      .filter((key) => visibleSet.has(key) && columnDefMap[key])
      .map((key) => columnDefMap[key]!);
  }, [columnOrder, visibleKeys, columnDefMap]);

  const handleColumnOrderChange = useCallback((orderedKeys: string[]) => {
    setColumnOrder((prev) => {
      const hidden = prev.filter((k) => !orderedKeys.includes(k));
      return [...orderedKeys, ...hidden];
    });
  }, []);

  const pickerColumns = useMemo(
    () =>
      columnDefs
        .filter((c) => !pinnedKeys.includes(c.key))
        .map((c) => ({ key: c.key, header: c.header })),
    [columnDefs, pinnedKeys],
  );

  const pickerVisibleKeys = visibleKeys.filter((k) => !pinnedKeys.includes(k));

  const handlePickerChange = useCallback(
    (keys: string[]) => {
      const pinnedVisible = pinnedKeys.filter((k) => visibleKeys.includes(k));
      setVisibleKeys([...keys, ...pinnedVisible]);
    },
    [pinnedKeys, visibleKeys],
  );

  return {
    visibleKeys,
    setVisibleKeys,
    columnOrder,
    visibleColumns,
    handleColumnOrderChange,
    columnPickerProps: {
      columns: pickerColumns,
      visibleKeys: pickerVisibleKeys,
      onChange: handlePickerChange,
    },
  };
}
