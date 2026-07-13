import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { TbChevronDown, TbTools, TbAdjustmentsHorizontal } from 'react-icons/tb';
import { Button } from '@/components';
import { useCustomizableTools, type ToolCatalogItem, type ToolDefinition } from '@/regionAPI/hooks';
import ToolsManagerModal from './ToolsManagerModal';

export type { ToolCatalogItem, ToolDefinition };

interface CustomizableToolsDropdownProps {
  /** รายการเครื่องมือที่หน้านี้ใช้งานได้จริง (มี onClick) */
  catalog: ToolCatalogItem[];
  /** รายการเครื่องมือ "ทั้งหมดในโมดูล" ไว้ให้เลือกในหน้าต่างจัดการ — ถ้าไม่ส่งมาจะ fallback เป็น catalog */
  fullCatalog?: ToolDefinition[];
  /** คีย์เฉพาะหน้า/เอกสาร ใช้แยกการตั้งค่าของผู้ใช้แต่ละหน้าออกจากกัน */
  scope: string;
  label?: string;
  maxSelection?: number;
}

const MENU_MIN_WIDTH = 260;

export default function CustomizableToolsDropdown({
  catalog,
  fullCatalog,
  scope,
  label = 'เครื่องมือ',
  maxSelection = 8,
}: CustomizableToolsDropdownProps) {
  const {
    visibleTools,
    pickerCatalog,
    selectedIds,
    setSelectedIds,
    maxSelection: max,
  } = useCustomizableTools(catalog, scope, maxSelection, fullCatalog);

  const [open, setOpen] = useState(false);
  const [isManaging, setIsManaging] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updateMenuPosition = useCallback(() => {
    if (!wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    setMenuPos({
      top: rect.bottom + 8,
      left: Math.max(8, rect.right - MENU_MIN_WIDTH),
    });
  }, []);

  useEffect(() => {
    if (!open) {
      setMenuPos(null);
      return;
    }
    updateMenuPosition();
    window.addEventListener('scroll', updateMenuPosition, true);
    window.addEventListener('resize', updateMenuPosition);
    return () => {
      window.removeEventListener('scroll', updateMenuPosition, true);
      window.removeEventListener('resize', updateMenuPosition);
    };
  }, [open, updateMenuPosition]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (wrapperRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  if (pickerCatalog.length === 0) return null;

  const menu = open && menuPos
    ? createPortal(
        <div
          ref={menuRef}
          role="menu"
          style={{
            position: 'fixed',
            top: menuPos.top,
            left: menuPos.left,
            minWidth: MENU_MIN_WIDTH,
            zIndex: 9999,
          }}
          className="rounded-xl border border-slate-200 bg-white shadow-[0_16px_48px_-12px_rgba(15,23,42,0.35)] ring-1 ring-slate-900/10 overflow-hidden py-1.5"
        >
          {visibleTools.length === 0 ? (
            <p className="px-3 py-2.5 text-sm text-slate-400">ยังไม่ได้เลือกเครื่องมือ</p>
          ) : (
            visibleTools.map((item) => {
              const Icon = item.icon;
              const disabled = item.disabled || !item.available;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  disabled={disabled}
                  title={!item.available ? 'ใช้ได้เฉพาะบางหน้าในโมดูลนี้' : undefined}
                  onClick={() => {
                    if (disabled) return;
                    setOpen(false);
                    item.onClick();
                  }}
                  className="w-full px-3 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-primary-50 flex items-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {Icon ? (
                    <span className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                      <Icon size={16} className="text-slate-600" />
                    </span>
                  ) : (
                    <span className="w-8 shrink-0" />
                  )}
                  <span className="min-w-0 flex-1 truncate">
                    {item.label}
                    {!item.available && (
                      <span className="block text-[11px] font-normal text-slate-400">ไม่พร้อมใช้งานในหน้านี้</span>
                    )}
                  </span>
                </button>
              );
            })
          )}
          <div className="border-t border-slate-100 mt-1 pt-1">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setIsManaging(true);
              }}
              className="w-full px-3 py-2.5 text-left text-sm font-medium text-primary-600 hover:bg-primary-50 flex items-center gap-3 transition-colors"
            >
              <span className="w-8 h-8 rounded-lg bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0">
                <TbAdjustmentsHorizontal size={16} />
              </span>
              <span className="truncate">จัดการเครื่องมือ</span>
            </button>
          </div>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      <div className="relative" ref={wrapperRef}>
        <Button
          variant="outline"
          icon={TbTools}
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="menu"
          className={
            open
              ? 'border-primary-300 bg-primary-50/80 text-primary-800 ring-2 ring-primary-200/60 shadow-sm'
              : ''
          }
        >
          <span className="inline-flex items-center gap-1">
            {label}
            <TbChevronDown
              size={14}
              className={`transition-transform ${open ? 'rotate-180 text-primary-600' : ''}`}
            />
          </span>
        </Button>
      </div>
      {menu}
      <ToolsManagerModal
        isOpen={isManaging}
        onClose={() => setIsManaging(false)}
        catalog={pickerCatalog}
        selectedIds={selectedIds}
        maxSelection={max}
        onSave={setSelectedIds}
      />
    </>
  );
}
