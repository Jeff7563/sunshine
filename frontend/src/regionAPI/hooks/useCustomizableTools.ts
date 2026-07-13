import { useCallback, useEffect, useMemo, useState } from 'react';
import type { IconType } from 'react-icons';
import { useAuth } from '@/regionAPI/auth/useAuth';

/** นิยามเครื่องมือหนึ่งตัว — ไม่ผูกกับ action ใดๆ ใช้เป็น "รายการที่มีอยู่จริงในโมดูล" สำหรับให้เลือก */
export type ToolDefinition = {
  id: string;
  label: string;
  icon?: IconType;
};

/** เครื่องมือที่หน้านี้ "ใช้งานได้จริง" — มี onClick ผูกกับ state ของหน้านั้นๆ */
export type ToolCatalogItem = ToolDefinition & {
  onClick: () => void;
  disabled?: boolean;
  /** แสดงเป็นค่าเริ่มต้นก่อนผู้ใช้ปรับแต่งเอง (default: true) */
  defaultVisible?: boolean;
};

/** เครื่องมือที่ resolve แล้วสำหรับแสดงใน dropdown จริง — อาจใช้ไม่ได้ในหน้านี้ก็ได้ */
export type ResolvedTool = ToolDefinition & {
  onClick: () => void;
  disabled?: boolean;
  /** false = มีอยู่ในโมดูลแต่หน้านี้ยังไม่รองรับ (เลือกไว้จากหน้าอื่น) */
  available: boolean;
};

const DEFAULT_MAX_TOOLS = 8;

function storageKey(scope: string, companyOsId?: number | null, userId?: number | null) {
  return `tools_prefs_${companyOsId ?? 0}_${userId ?? 0}_${scope}`;
}

function loadSelection(key: string): string[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((p) => typeof p === 'string') : null;
  } catch {
    return null;
  }
}

function saveSelection(key: string, ids: string[]) {
  localStorage.setItem(key, JSON.stringify(ids));
}

/**
 * จัดการ "เครื่องมือ" (ปุ่มเสริมในหน้าฟอร์ม เช่น พิมพ์/ส่งอีเมล) ที่ผู้ใช้เลือกเองได้
 * ต่างจาก useDashboardFavorites ตรงที่ทำงานกับ action (onClick) ของหน้านั้นๆ ไม่ใช่ path ของเมนู
 *
 * `catalog` คือเครื่องมือที่หน้านี้ใช้งานได้จริง (มี onClick)
 * `fullCatalog` คือรายการเครื่องมือ "ทั้งหมดในโมดูล" ไว้ให้เลือกในหน้าต่างจัดการ — ถ้าไม่ส่งมาจะ fallback เป็น catalog
 */
export function useCustomizableTools(
  catalog: ToolCatalogItem[],
  scope: string,
  maxSelection: number = DEFAULT_MAX_TOOLS,
  fullCatalog?: ToolDefinition[],
) {
  const { account } = useAuth();
  const key = storageKey(scope, account?.company_os_id, account?.acc_id);
  const pickerCatalog = fullCatalog ?? catalog;

  const defaultIds = useMemo(
    () => catalog.filter((item) => item.defaultVisible !== false).map((item) => item.id),
    [catalog],
  );

  const [selectedIds, setSelectedIdsState] = useState<string[]>(() => loadSelection(key) ?? defaultIds);
  const [isCustomized, setIsCustomized] = useState<boolean>(() => loadSelection(key) !== null);

  useEffect(() => {
    const stored = loadSelection(key);
    setSelectedIdsState(stored ?? defaultIds);
    setIsCustomized(stored !== null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    const validIds = new Set(pickerCatalog.map((item) => item.id));
    setSelectedIdsState((prev) => {
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [pickerCatalog]);

  const setSelectedIds = useCallback(
    (ids: string[]) => {
      const validIds = new Set(pickerCatalog.map((item) => item.id));
      const next = ids.filter((id) => validIds.has(id)).slice(0, maxSelection);
      setSelectedIdsState(next);
      setIsCustomized(true);
      saveSelection(key, next);
    },
    [pickerCatalog, key, maxSelection],
  );

  const resetToDefault = useCallback(() => {
    localStorage.removeItem(key);
    setSelectedIdsState(defaultIds);
    setIsCustomized(false);
  }, [key, defaultIds]);

  const catalogById = useMemo(() => new Map(catalog.map((item) => [item.id, item])), [catalog]);
  const pickerById = useMemo(() => new Map(pickerCatalog.map((item) => [item.id, item])), [pickerCatalog]);

  const visibleTools = useMemo(
    () =>
      selectedIds
        .map((id): ResolvedTool | null => {
          const implemented = catalogById.get(id);
          if (implemented) return { ...implemented, available: true };
          const def = pickerById.get(id);
          if (def) return { ...def, onClick: () => {}, disabled: true, available: false };
          return null;
        })
        .filter((item): item is ResolvedTool => Boolean(item)),
    [selectedIds, catalogById, pickerById],
  );

  return {
    visibleTools,
    catalog,
    pickerCatalog,
    selectedIds,
    setSelectedIds,
    resetToDefault,
    isCustomized,
    maxSelection,
  };
}
