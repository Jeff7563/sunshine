import { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { TbFilter, TbX, TbSearch } from 'react-icons/tb';
import DatePicker from '@/components/forms/DatePicker';
import { BodyText } from '@/components/data-display/Typography';
import { RememberPreferenceToggle } from './RememberPreferenceToggle';

export type FilterSelectOption = string | { value: string; label: string };

export type StockCheckboxFilterSection = {
  key: string;
  label: string;
  options: FilterSelectOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  alwaysShow?: boolean;
};

interface StockFilterPanelProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  dateFrom: string;
  dateTo: string;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  checkboxSections: StockCheckboxFilterSection[];
  onReset: () => void;
  extraActions?: React.ReactNode;
  /** เนื้อหาเพิ่มใน dropdown ตัวกรอง (เช่น toggle ยังไม่ดำเนินการ/ดำเนินการแล้ว) */
  dropdownExtra?: React.ReactNode;
  /** จำนวนตัวกรองเพิ่มสำหรับ badge บนปุ่มตัวกรอง */
  extraActiveCount?: number;
  variant?: 'bar' | 'inline';
  dropdownId?: string;
  showDateInToolbar?: boolean;
  showDateInDropdown?: boolean;
  dropdownClassName?: string;
  rememberOptions?: {
    enabled: boolean;
    onChange: (next: boolean) => void;
    label?: string;
  };
}

const normalizeOption = (opt: FilterSelectOption) =>
  typeof opt === 'string' ? { value: opt, label: opt } : opt;

const CheckboxGroup = ({
  label,
  options,
  selected,
  onChange,
  alwaysShow = false,
}: {
  label: string;
  options: FilterSelectOption[];
  selected: string[];
  onChange: (next: string[]) => void;
  alwaysShow?: boolean;
}) => {
  const normalized = options.map(normalizeOption);

  if (!alwaysShow && normalized.length === 0) return null;

  const toggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((s) => s !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <div>
      <BodyText className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">{label}</BodyText>
      {normalized.length === 0 ? (
        <BodyText className="text-xs text-slate-400 italic px-1">ยังไม่มีข้อมูล</BodyText>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {normalized.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-sm text-slate-700"
            >
              <input
                type="checkbox"
                checked={selected.includes(opt.value)}
                onChange={() => toggle(opt.value)}
                className="rounded text-primary-500 focus:ring-primary-500 border-slate-300"
              />
              <span className="truncate" title={opt.label}>{opt.label}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

export function StockFilterPanel({
  searchTerm,
  onSearchChange,
  searchPlaceholder = 'ค้นหาเลขที่รับ, เลขตัวถัง, ยี่ห้อ, ผู้จำหน่าย...',
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  checkboxSections,
  onReset,
  extraActions,
  variant = 'bar',
  dropdownId = 'stock-filter-panel-dropdown',
  showDateInToolbar = true,
  showDateInDropdown = false,
  dropdownClassName = '',
  rememberOptions,
  dropdownExtra,
  extraActiveCount = 0,
}: StockFilterPanelProps) {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, right: 0 });
  const isInline = variant === 'inline';

  const checkboxActiveCount = useMemo(
    () => checkboxSections.reduce((sum, s) => sum + s.selected.length, 0),
    [checkboxSections],
  );

  const dateActive = dateFrom || dateTo ? 1 : 0;
  const activeCount = checkboxActiveCount + dateActive + extraActiveCount;
  const hasActiveFilters = activeCount > 0 || !!searchTerm;

  const updateDropdownPosition = () => {
    if (filterButtonRef.current) {
      const rect = filterButtonRef.current.getBoundingClientRect();
      setDropdownPos({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
    }
  };

  useEffect(() => {
    if (!isAdvancedOpen) return;
    updateDropdownPosition();
    const handleReposition = () => updateDropdownPosition();
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [isAdvancedOpen]);

  useEffect(() => {
    if (!isAdvancedOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (filterButtonRef.current?.contains(event.target as Node)) return;
      const dropdown = document.getElementById(dropdownId);
      if (dropdown?.contains(event.target as Node)) return;
      setIsAdvancedOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isAdvancedOpen, dropdownId]);

  const filterDropdown =
    isAdvancedOpen &&
    createPortal(
      <div
        id={dropdownId}
        style={{ top: dropdownPos.top, right: dropdownPos.right }}
        className={`fixed z-[9999] w-[min(560px,calc(100vw-2rem))] bg-white border border-slate-200 rounded-2xl shadow-xl p-4 space-y-4 max-h-[70vh] overflow-y-auto ${dropdownClassName}`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <BodyText className="text-sm font-bold text-slate-800">ตัวกรอง</BodyText>
          <div className="flex items-center gap-2">
            {rememberOptions && (
              <RememberPreferenceToggle
                compact
                enabled={rememberOptions.enabled}
                onChange={rememberOptions.onChange}
                label={rememberOptions.label || 'จำค่า'}
              />
            )}
            <button type="button" onClick={() => setIsAdvancedOpen(false)} className="text-slate-400 hover:text-slate-600">
              <TbX size={18} />
            </button>
          </div>
        </div>

        {showDateInDropdown && (
          <div>
            <BodyText className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">ช่วงวันที่รับ</BodyText>
            <div className="grid grid-cols-2 gap-2">
              <DatePicker value={dateFrom} onChange={onDateFromChange} placeholder="จากวันที่" />
              <DatePicker value={dateTo} onChange={onDateToChange} placeholder="ถึงวันที่" />
            </div>
          </div>
        )}

        {dropdownExtra}

        {checkboxSections.map((section) => (
          <CheckboxGroup
            key={section.key}
            label={section.label}
            options={section.options}
            selected={section.selected}
            onChange={section.onChange}
            alwaysShow={section.alwaysShow}
          />
        ))}

      </div>,
      document.body,
    );

  const controls = (
    <>
      <div className={`relative ${isInline ? 'w-[220px] sm:w-[260px]' : 'flex-1 w-full'}`}>
        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-normal focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
        />
      </div>

      {showDateInToolbar && (
        <>
          <div className="w-[128px] shrink-0">
            <DatePicker value={dateFrom} onChange={onDateFromChange} placeholder="จากวันที่" />
          </div>
          <div className="w-[128px] shrink-0">
            <DatePicker value={dateTo} onChange={onDateToChange} placeholder="ถึงวันที่" />
          </div>
        </>
      )}

      <button
        ref={filterButtonRef}
        type="button"
        onClick={() => {
          if (!isAdvancedOpen) updateDropdownPosition();
          setIsAdvancedOpen(!isAdvancedOpen);
        }}
        className="shrink-0 flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-[13px] font-medium hover:bg-slate-50 hover:text-primary-600 transition-colors shadow-sm"
      >
        <TbFilter size={17} />
        <span>ตัวกรอง</span>
        {activeCount > 0 && (
          <span className="bg-primary-500 text-white text-[10px] min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-1 font-semibold">
            {activeCount}
          </span>
        )}
      </button>

      {extraActions}

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onReset}
          className="shrink-0 flex items-center gap-1 px-2 py-2 text-slate-500 hover:text-rose-600 text-[13px] font-medium transition-colors"
          title="ล้างตัวกรอง"
        >
          <TbX size={16} />
        </button>
      )}
    </>
  );

  if (isInline) {
    return (
      <div className="flex flex-wrap items-center gap-2 justify-end">
        {controls}
        {filterDropdown}
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-3 relative z-40">
      <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-col lg:flex-row gap-2 shadow-sm items-center">
        {controls}
      </div>
      {filterDropdown}
    </div>
  );
}
