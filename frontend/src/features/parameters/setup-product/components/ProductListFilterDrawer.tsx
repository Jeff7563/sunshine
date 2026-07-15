import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaXmark } from 'react-icons/fa6';
import { TbFilter, TbSearch } from 'react-icons/tb';
import type { ProductListFilterOption, ProductListFilters } from '@/regionAPI/pd/productListFilters';
import type { ProductApprovalStatus } from '@/regionAPI/pd/productSetupWizardTypes';

const SEARCH_THRESHOLD = 8;
const INITIAL_VISIBLE_OPTIONS = 5;

export interface ProductListFilterDrawerProps {
  open: boolean;
  onClose: () => void;
  filters: ProductListFilters;
  onChange: (next: ProductListFilters) => void;
  onReset: () => void;
  typeOptions: ProductListFilterOption[];
  brandOptions: ProductListFilterOption[];
  modelOptions: ProductListFilterOption[];
  submodelOptions: ProductListFilterOption[];
  colorOptions: ProductListFilterOption[];
  statusOptions: { value: ProductApprovalStatus; label: string }[];
}

function toggleId(ids: number[], id: number): number[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}

function toggleStatus(
  statuses: ProductApprovalStatus[],
  status: ProductApprovalStatus,
): ProductApprovalStatus[] {
  return statuses.includes(status)
    ? statuses.filter((s) => s !== status)
    : [...statuses, status];
}

const CheckboxSection: React.FC<{
  label: string;
  options: ProductListFilterOption[];
  selected: number[];
  onToggle: (id: number) => void;
}> = ({ label, options, selected, onToggle }) => {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const showSearch = options.length >= SEARCH_THRESHOLD;

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return options;
    return options.filter((o) => o.label.toLowerCase().includes(term));
  }, [options, query]);

  const isSearching = query.trim() !== '';
  const canExpand = !isSearching && visible.length > INITIAL_VISIBLE_OPTIONS;
  const displayedOptions =
    canExpand && !expanded
      ? visible.slice(0, INITIAL_VISIBLE_OPTIONS)
      : visible;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">{label}</p>
        {selected.length > 0 && (
          <span className="text-[11px] font-semibold text-primary-600">{selected.length} เลือก</span>
        )}
      </div>
      {showSearch && (
        <div className="relative mb-2">
          <TbSearch
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            size={14}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setExpanded(false);
            }}
            placeholder={`ค้นหา${label}...`}
            className="w-full pl-8 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] focus:bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none"
          />
        </div>
      )}
      {options.length === 0 ? (
        <p className="text-xs text-slate-400 italic px-1">ยังไม่มีข้อมูล</p>
      ) : visible.length === 0 ? (
        <p className="text-xs text-slate-400 italic px-1">ไม่พบรายการที่ค้นหา</p>
      ) : (
        <>
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 gap-1 pr-0.5 ${
              expanded ? 'max-h-44 overflow-y-auto' : ''
            }`}
          >
          {displayedOptions.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-sm text-slate-700"
            >
              <input
                type="checkbox"
                checked={selected.includes(opt.value)}
                onChange={() => onToggle(opt.value)}
                className="rounded text-primary-500 focus:ring-primary-500 border-slate-300 shrink-0"
              />
              <span className="truncate" title={opt.label}>
                {opt.label}
              </span>
            </label>
          ))}
          </div>
          {canExpand && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-2 text-xs font-semibold text-primary-600 hover:text-primary-700 transition-colors"
            >
              {expanded
                ? 'ย่อ'
                : `แสดงเพิ่มเติม (${visible.length - INITIAL_VISIBLE_OPTIONS})`}
            </button>
          )}
        </>
      )}
    </div>
  );
};

const PriceRangeRow: React.FC<{
  label: string;
  min: string;
  max: string;
  onMinChange: (v: string) => void;
  onMaxChange: (v: string) => void;
}> = ({ label, min, max, onMinChange, onMaxChange }) => (
  <div>
    <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">{label}</p>
    <div className="grid grid-cols-2 gap-2">
      <input
        type="number"
        inputMode="decimal"
        value={min}
        onChange={(e) => onMinChange(e.target.value)}
        placeholder="จาก"
        className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[13px] focus:bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none"
      />
      <input
        type="number"
        inputMode="decimal"
        value={max}
        onChange={(e) => onMaxChange(e.target.value)}
        placeholder="ถึง"
        className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[13px] focus:bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none"
      />
    </div>
  </div>
);

const ProductListFilterDrawer: React.FC<ProductListFilterDrawerProps> = ({
  open,
  onClose,
  filters,
  onChange,
  onReset,
  typeOptions,
  brandOptions,
  modelOptions,
  submodelOptions,
  colorOptions,
  statusOptions,
}) => {
  if (!open) return null;

  const patch = (partial: Partial<ProductListFilters>) => onChange({ ...filters, ...partial });

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-neutralTrue-900/40 backdrop-blur-[1px] animate-in fade-in duration-200"
        aria-label="ปิดตัวกรอง"
        onClick={onClose}
      />
      <aside className="relative w-full max-w-md h-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-250">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2">
            <TbFilter size={18} className="text-primary-600" />
            <h3 className="font-bold text-base text-slate-800">ตัวกรองรายการ</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <FaXmark className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <CheckboxSection
            label="ประเภท"
            options={typeOptions}
            selected={filters.typeIds}
            onToggle={(id) => patch({ typeIds: toggleId(filters.typeIds, id) })}
          />
          <CheckboxSection
            label="แบรนด์"
            options={brandOptions}
            selected={filters.brandIds}
            onToggle={(id) => patch({ brandIds: toggleId(filters.brandIds, id) })}
          />
          <CheckboxSection
            label="รุ่นหลัก"
            options={modelOptions}
            selected={filters.modelIds}
            onToggle={(id) => patch({ modelIds: toggleId(filters.modelIds, id) })}
          />
          <CheckboxSection
            label="รุ่นย่อย"
            options={submodelOptions}
            selected={filters.submodelIds}
            onToggle={(id) => patch({ submodelIds: toggleId(filters.submodelIds, id) })}
          />
          <CheckboxSection
            label="สี"
            options={colorOptions}
            selected={filters.colorIds}
            onToggle={(id) => patch({ colorIds: toggleId(filters.colorIds, id) })}
          />
          <PriceRangeRow
            label="ราคาต้นทุน"
            min={filters.costMin}
            max={filters.costMax}
            onMinChange={(v) => patch({ costMin: v })}
            onMaxChange={(v) => patch({ costMax: v })}
          />
          <PriceRangeRow
            label="ราคาขาย"
            min={filters.sellMin}
            max={filters.sellMax}
            onMinChange={(v) => patch({ sellMin: v })}
            onMaxChange={(v) => patch({ sellMax: v })}
          />
          <div>
            <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">สถานะ</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {statusOptions.map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-sm text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={filters.statuses.includes(opt.value)}
                    onChange={() => patch({ statuses: toggleStatus(filters.statuses, opt.value) })}
                    className="rounded text-primary-500 focus:ring-primary-500 border-slate-300"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-100 px-5 py-3 flex items-center justify-between gap-3 bg-slate-50">
          <button
            type="button"
            onClick={onReset}
            className="text-[13px] font-medium text-slate-500 hover:text-rose-600 transition-colors"
          >
            ล้างค่าทั้งหมด
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-[13px] font-semibold rounded-xl transition-colors shadow-sm"
          >
            เสร็จสิ้น
          </button>
        </div>
      </aside>
    </div>,
    document.body,
  );
};

export default ProductListFilterDrawer;
