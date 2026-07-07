import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { IconType } from 'react-icons';
import { TbChevronDown, TbTools } from 'react-icons/tb';
import { Button } from '@/components';

export type StockHeaderToolItem = {
  id: string;
  label: string;
  icon?: IconType;
  onClick: () => void;
  disabled?: boolean;
};

interface StockHeaderToolsDropdownProps {
  items: StockHeaderToolItem[];
  label?: string;
}

const MENU_MIN_WIDTH = 248;

export default function StockHeaderToolsDropdown({
  items,
  label = 'เครื่องมือ',
}: StockHeaderToolsDropdownProps) {
  const [open, setOpen] = useState(false);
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

  if (items.length === 0) return null;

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
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  if (item.disabled) return;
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
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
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
    </>
  );
}
