import { useState, useMemo, useCallback, useEffect } from 'react';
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
  /** Persist visible columns/order by page */
  storageKey?: string;
  /** Toggle persistence on/off while keeping the current session state */
  persistenceEnabled?: boolean;
};

type PersistedStockColumns = {
  visibleKeys?: string[];
  columnOrder?: string[];
};

const dedupeKeys = (keys: string[]) => Array.from(new Set(keys));

const areArraysEqual = (left: string[], right: string[]) =>
  left.length === right.length && left.every((value, index) => value === right[index]);

const normalizeColumnOrder = (columnOrder: string[] | undefined, allKeys: string[]) => {
  const validOrder = dedupeKeys((columnOrder || []).filter((key) => allKeys.includes(key)));
  const missingKeys = allKeys.filter((key) => !validOrder.includes(key));
  return [...validOrder, ...missingKeys];
};

const normalizeVisibleKeys = (
  visibleKeys: string[] | undefined,
  allKeys: string[],
  defaultVisibleKeys: string[],
  pinnedKeys: string[],
) => {
  const fallback = dedupeKeys(defaultVisibleKeys.filter((key) => allKeys.includes(key)));
  const nextVisible = dedupeKeys((visibleKeys || fallback).filter((key) => allKeys.includes(key)));
  const pinnedVisible = dedupeKeys(pinnedKeys.filter((key) => allKeys.includes(key)));
  const merged = dedupeKeys([...nextVisible, ...pinnedVisible]);
  return merged.length > 0 ? merged : dedupeKeys([...fallback, ...pinnedVisible]);
};

const readPersistedColumns = (
  storageKey: string | undefined,
  persistenceEnabled: boolean,
  allKeys: string[],
  defaultVisibleKeys: string[],
  pinnedKeys: string[],
): PersistedStockColumns => {
  if (!storageKey || !persistenceEnabled || typeof window === 'undefined') {
    return {
      visibleKeys: normalizeVisibleKeys(undefined, allKeys, defaultVisibleKeys, pinnedKeys),
      columnOrder: normalizeColumnOrder(undefined, allKeys),
    };
  }

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return {
        visibleKeys: normalizeVisibleKeys(undefined, allKeys, defaultVisibleKeys, pinnedKeys),
        columnOrder: normalizeColumnOrder(undefined, allKeys),
      };
    }

    const parsed = JSON.parse(raw) as PersistedStockColumns;
    return {
      visibleKeys: normalizeVisibleKeys(parsed.visibleKeys, allKeys, defaultVisibleKeys, pinnedKeys),
      columnOrder: normalizeColumnOrder(parsed.columnOrder, allKeys),
    };
  } catch {
    return {
      visibleKeys: normalizeVisibleKeys(undefined, allKeys, defaultVisibleKeys, pinnedKeys),
      columnOrder: normalizeColumnOrder(undefined, allKeys),
    };
  }
};

export function useStockTableColumns<T>(
  columnDefs: StockTableColumnDef<T>[],
  { allKeys, defaultVisibleKeys, pinnedKeys = ['tools'], storageKey, persistenceEnabled = true }: UseStockTableColumnsOptions,
) {
  const [visibleKeys, setVisibleKeys] = useState<string[]>(() =>
    readPersistedColumns(storageKey, persistenceEnabled, allKeys, defaultVisibleKeys, pinnedKeys).visibleKeys || [],
  );
  const [columnOrder, setColumnOrder] = useState<string[]>(() =>
    readPersistedColumns(storageKey, persistenceEnabled, allKeys, defaultVisibleKeys, pinnedKeys).columnOrder || [],
  );

  useEffect(() => {
    setVisibleKeys((prev) => {
      const next = normalizeVisibleKeys(prev, allKeys, defaultVisibleKeys, pinnedKeys);
      return areArraysEqual(prev, next) ? prev : next;
    });
    setColumnOrder((prev) => {
      const next = normalizeColumnOrder(prev, allKeys);
      return areArraysEqual(prev, next) ? prev : next;
    });
  }, [allKeys, defaultVisibleKeys, pinnedKeys]);

  useEffect(() => {
    if (!storageKey || typeof window === 'undefined') {
      return;
    }

    if (!persistenceEnabled) {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore storage errors when persistence is disabled.
      }
      return;
    }

    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({
          visibleKeys,
          columnOrder,
        } satisfies PersistedStockColumns),
      );
    } catch {
      // Ignore storage quota/private mode errors and keep the current in-memory state.
    }
  }, [storageKey, persistenceEnabled, visibleKeys, columnOrder]);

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
