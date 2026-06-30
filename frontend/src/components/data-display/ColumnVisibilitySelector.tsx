import { useState, useRef, useEffect } from 'react';
import { TbColumns, TbCheck } from 'react-icons/tb';
import { BodyText } from './Typography';

interface ColumnVisibilitySelectorProps {
  columns: { key?: string; header: React.ReactNode }[];
  visibleKeys: string[];
  onChange: (keys: string[]) => void;
  hideIcon?: boolean;
  buttonClassName?: string;
}

export function ColumnVisibilitySelector({ columns, visibleKeys, onChange, hideIcon, buttonClassName }: ColumnVisibilitySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleColumn = (key: string) => {
    if (visibleKeys.includes(key)) {
      if (visibleKeys.length > 1) { // Prevent hiding all columns
        onChange(visibleKeys.filter(k => k !== key));
      }
    } else {
      onChange([...visibleKeys, key]);
    }
  };

  const validColumns = columns.filter(c => c.key); // Only columns with keys can be toggled

  if (validColumns.length === 0) return null;

  return (
    <div className="relative inline-block text-left" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={buttonClassName || "flex items-center gap-2 px-3 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-[13px] font-medium hover:bg-slate-50 transition-colors shadow-sm"}
      >
        {!hideIcon && <TbColumns size={18} className="text-slate-500" />}
        เลือกคอลัมน์
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-56 origin-top-right rounded-xl bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none animate-in fade-in zoom-in-95 duration-200">
          <div className="p-2 space-y-1">
            <div className="px-3 py-2 border-b border-slate-100 mb-2">
              <BodyText className="text-xs font-bold text-slate-700 uppercase tracking-wider">แสดงคอลัมน์</BodyText>
            </div>
            {validColumns.map((col) => {
              const isVisible = visibleKeys.includes(col.key as string);
              return (
                <label
                  key={col.key as string}
                  className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 cursor-pointer text-sm text-slate-700 rounded-lg transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={isVisible}
                    onChange={() => toggleColumn(col.key as string)}
                    className="rounded text-primary-500 focus:ring-primary-500 border-slate-300"
                  />
                  <span className="truncate">{typeof col.header === 'string' ? col.header : col.key}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
