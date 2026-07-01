import { SectionTitle } from '../data-display/Typography';
import { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { TbFilter, TbX, TbSearch } from 'react-icons/tb';
import DatePicker from '@/components/forms/DatePicker';
import { BodyText } from '@/components/data-display/Typography';
import type { SalesDashboardFilters, VehicleCondition, VehicleType, SalesStatus } from '@/regionAPI/sl/pageHooks/sales-dashboard/types';
import { useOgBranch } from '@/regionAPI/og/og_branch/hook';

interface FilterPanelProps {
  filters: SalesDashboardFilters;
  onChange: (changes: Partial<SalesDashboardFilters>) => void;
  onReset: () => void;
  isOpen?: boolean; // deprecated prop, kept for compatibility if passed
  hideSource?: boolean;
  hideOpenForSale?: boolean;
  hideVehicleCondition?: boolean;
  hideVehicleType?: boolean;
  hideBranch?: boolean;
  hideDocumentType?: boolean;
  hideStatus?: boolean;
  hideDate?: boolean;
  customBranchOptions?: string[];
  customSourceOptions?: string[];
  customDocumentTypeBySource?: Record<string, string[]>;
  customDocumentOptions?: string[];
  customStatusOptions?: { value: string; label: string }[];
  customVehicleTypeOptions?: { value: string; label: string }[];
  customVehicleConditionOptions?: { value: string; label: string }[];
  searchPlaceholder?: string;
  documentTypeLabel?: string;
  numericFilterConfig?: { key: string; label: string }[];
}

const defaultBranchOptions = ['all', 'สาขากรุงเทพ', 'สาขาราชบุรี', 'สาขาชลบุรี', 'สาขานครปฐม', 'สาขาสุราษฎร์ธานี'];

// Map of Source -> Document Types
const defaultDocumentTypeBySource: Record<string, string[]> = {
  'บันทึกการขาย': [
    'ใบเสนอราคา', 'บันทึกประเมินราคารถ', 'บันทึกการจอง', 'บันทึกรับเงินมัดจำจากลูกหนี้', 
    'บันทึกคืนเงินมัดจำ', 'อนุมัติคืนเงินมัดจำ', 'บันทึกใบคำขอสินเชื่อ', 'บันทึกอนุมัติพิจารณาสินเชื่อ',
    'บันทึกการขายผ่อน/เช่าซื้อ', 'บันทึกใบคำขอขายสด', 'บันทึกใบคำขอขายไฟแนนซ์', 'บันทึกการขายสด',
    'บันทึกการขายไฟแนนซ์', 'บันทึกการขายเช่าซื้อ', 'บันทึกแก้ไขสัญญาเช่าซื้อ', 'บันทึกการขายส่งเอเย่นต์',
    'บันทึกประวัติลูกค้า', 'บันทึกรายได้ประจำเดือน', 'บันทึกย้ายข้อมูล'
  ],
  'สอบถามข้อมูล': [
    'สอบถามใบคำขอ', 'ประวัติลูกค้า', 'ประวัติผู้ค้ำประกัน', 'สอบถามกลุ่มลูกค้า',
    'สอบถามสัญญาที่ถูกยกเลิก', 'ข้อมูลที่ย้ายออกจากระบบแล้ว', 'คำนวณค่างวดและราคาขาย'
  ],
  'เครื่องมืออื่น ๆ': [
    'สร้าง Dawnpay กรณียกเลิกใบเสร็จ', 'แก้ไขต้นทุนขายส่ง', 'ปรับปรุง EFRATE'
  ],
};

// All document types (flattened)
const defaultAllDocumentOptions = Array.from(new Set(Object.values(defaultDocumentTypeBySource).flat()));

// The user defined "Source" as the top navbar menus
const defaultSourceOptions: string[] = ['all', 'บันทึกการขาย', 'สอบถามข้อมูล', 'รายงาน', 'รายการความเคลื่อนไหว', 'ประวัติการขายทั้งหมด', 'เครื่องมืออื่น ๆ'];

const defaultStatusOptions = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'active', label: 'ใช้งาน' },
  { value: 'cancelled', label: 'ยกเลิก' },
  { value: 'pending', label: 'รอดำเนินการ' },
];
const openForSaleOptions: SalesDashboardFilters['openForSale'][] = ['all', 'opened', 'not-opened'];

const labelForType: Record<VehicleType | 'all', string> = { all: 'ทั้งหมด', new: 'รถใหม่', used: 'รถมือสอง' };
const labelForCondition: Record<VehicleCondition | 'all', string> = { all: 'ทั้งหมด', new: 'สภาพใหม่', old: 'สภาพเก่า' };
const labelForSource = (src: string) => src === 'all' ? 'ทั้งหมด' : src;
const labelForOpenSale: Record<SalesDashboardFilters['openForSale'], string> = { all: 'ทั้งหมด', opened: 'เปิดขายแล้ว', 'not-opened': 'ยังไม่เปิดขาย' };

const vehicleTypeOptions: (VehicleType | 'all')[] = ['all', 'new', 'used'];
const vehicleConditionOptions: (VehicleCondition | 'all')[] = ['all', 'new', 'old'];

export const FilterPanel = ({ 
  filters, onChange, onReset, 
  hideSource = false, hideOpenForSale = false,
  hideVehicleCondition = false, hideVehicleType = false,
  hideBranch = false, hideDocumentType = false,
  hideStatus = false, hideDate = false,
  customBranchOptions, customSourceOptions, customDocumentTypeBySource,
  customDocumentOptions, customStatusOptions, searchPlaceholder,
  customVehicleTypeOptions, customVehicleConditionOptions,
  documentTypeLabel = "ประเภทเอกสาร",
  numericFilterConfig = []
}: FilterPanelProps) => {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, right: 0 });

  const updateDropdownPosition = () => {
    if (filterButtonRef.current) {
      const rect = filterButtonRef.current.getBoundingClientRect();
      setDropdownPos({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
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
      const dropdown = document.getElementById('filter-panel-advanced-dropdown');
      if (dropdown?.contains(event.target as Node)) return;
      setIsAdvancedOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isAdvancedOpen]);

  const { data: apiBranches } = useOgBranch();
  
  const branchOptions = useMemo(() => {
    if (customBranchOptions) return customBranchOptions;
    if (apiBranches && apiBranches.length > 0) {
      return ['all', ...apiBranches.map(b => b.og_branch_name)];
    }
    return defaultBranchOptions;
  }, [customBranchOptions, apiBranches]);
  
  const sourceOptions = customSourceOptions || defaultSourceOptions;
  const documentTypeBySource = customDocumentTypeBySource || defaultDocumentTypeBySource;
  const allDocumentOptions = customDocumentOptions || defaultAllDocumentOptions;

  // Dynamic document options based on selected source
  let currentDocOptions = allDocumentOptions;
  if (filters.source && filters.source !== 'all' && documentTypeBySource[filters.source]) {
    currentDocOptions = documentTypeBySource[filters.source] || [];
  }
  const documentOptions = customDocumentOptions || ['all', ...currentDocOptions];
  
  const statusOptions = customStatusOptions || defaultStatusOptions;

  const vehicleTypeOpts = customVehicleTypeOptions || vehicleTypeOptions.map(o => ({ value: o, label: labelForType[o] }));
  const vehicleConditionOpts = customVehicleConditionOptions || vehicleConditionOptions.map(o => ({ value: o, label: labelForCondition[o] }));

  const handleSourceChange = (newSource: string) => {
    // If the currently selected document type is not in the new source's options, reset it
    let newDocType = filters.documentType;
    if (newSource !== 'all' && newDocType && newDocType !== 'all') {
      const validDocs = documentTypeBySource[newSource] || [];
      if (!validDocs.includes(newDocType)) {
        newDocType = 'all';
      }
    }
    onChange({ source: newSource as any, documentType: newDocType });
  };

  // Count active filters (excluding search and dates for badge count)
  let activeCount = 0;
  if (filters.branch && filters.branch !== 'all') activeCount++;
  if (filters.documentType && filters.documentType !== 'all') activeCount++;
  if (filters.vehicleType && filters.vehicleType !== 'all') activeCount++;
  if (filters.vehicleCondition && filters.vehicleCondition !== 'all') activeCount++;
  if (!hideSource && filters.source && filters.source !== 'all') activeCount++;
  if (filters.status && filters.status !== 'all') activeCount++;
  if (!hideOpenForSale && filters.openForSale && filters.openForSale !== 'all') activeCount++;
  if (filters.numericFilters && Object.keys(filters.numericFilters).length > 0) {
    activeCount += Object.keys(filters.numericFilters).length;
  }

  return (
    <div className="w-full flex flex-col gap-3 relative z-40">
      {/* Top Quick Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-col lg:flex-row gap-2 shadow-sm items-center">
        <div className="flex-1 relative w-full">
          <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="search"
            value={filters.searchTerm || ''}
            onChange={(e) => onChange({ searchTerm: e.target.value })}
            placeholder={searchPlaceholder || "ค้นหาเลขสัญญา, ชื่อลูกค้า..."}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-normal focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
          />
        </div>
        
        <div className="flex items-center gap-2 w-full lg:w-auto flex-wrap pb-1 lg:pb-0">
          {!hideDate && (
            <>
              <div className="w-[140px] shrink-0">
                <DatePicker value={filters.dateFrom || ''} onChange={(v) => onChange({ dateFrom: v })} placeholder="จากวันที่" />
              </div>
              <div className="w-[140px] shrink-0">
                <DatePicker value={filters.dateTo || ''} onChange={(v) => onChange({ dateTo: v })} placeholder="ถึงวันที่" />
              </div>
            </>
          )}
          <button
            ref={filterButtonRef}
            onClick={() => {
              if (!isAdvancedOpen) updateDropdownPosition();
              setIsAdvancedOpen(!isAdvancedOpen);
            }}
            className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-[13px] font-bold hover:bg-slate-100 hover:text-primary-600 transition-colors"
          >
            <TbFilter size={18} />
            <BodyText as="span" className="font-medium text-sm">ตัวกรองเพิ่มเติม</BodyText>
            {activeCount > 0 && (
              <BodyText as="span" className="bg-primary-500 text-primary-text text-xs w-5 h-5 flex items-center justify-center rounded-full ml-1 font-medium">
                {activeCount}
              </BodyText>
            )}
          </button>

          {/* Advanced Filter Dropdown — portaled to avoid overflow clipping */}
          {isAdvancedOpen && createPortal(
            <div
              id="filter-panel-advanced-dropdown"
              style={{ position: 'fixed', top: dropdownPos.top, right: dropdownPos.right, zIndex: 250 }}
              className="w-[340px] sm:w-[420px] max-h-[75vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-xl flex flex-col animate-in fade-in zoom-in-95 duration-200 custom-scrollbar"
            >
              <div className="sticky top-0 bg-white/95 backdrop-blur-sm px-5 py-4 border-b border-slate-100 flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-primary-50 rounded-lg text-primary-500">
                    <TbFilter size={18} />
                  </div>
                  <SectionTitle as="h3" className="font-bold text-slate-800 text-sm">ตัวกรองขั้นสูง</SectionTitle>
                </div>
                <button onClick={() => setIsAdvancedOpen(false)} className="text-slate-400 hover:text-slate-700 transition p-1">
                  <TbX size={20} />
                </button>
              </div>

              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {!hideBranch && (
                  <div className="sm:col-span-2">
                    <label className="text-[12px] font-medium uppercase tracking-wider text-slate-500 mb-2 block">สาขา</label>
                    <select value={filters.branch || 'all'} onChange={(e) => onChange({ branch: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13px] font-normal text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10">
                      {branchOptions.map(o => <option key={o} value={o}>{o === 'all' ? 'ทั้งหมด' : o}</option>)}
                    </select>
                  </div>
                )}

                {!hideSource && (
                  <div className="sm:col-span-2">
                    <label className="text-[12px] font-medium uppercase tracking-wider text-slate-500 mb-2 block">แหล่งที่มา</label>
                    <select value={filters.source || 'all'} onChange={(e) => handleSourceChange(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13px] font-normal text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10">
                      {sourceOptions.map(o => <option key={o} value={o}>{labelForSource(o)}</option>)}
                    </select>
                  </div>
                )}
                
                {!hideDocumentType && (
                  <div>
                    <label className="text-[12px] font-medium uppercase tracking-wider text-slate-500 mb-2 block">{documentTypeLabel}</label>
                    <select value={filters.documentType || 'all'} onChange={(e) => onChange({ documentType: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13px] font-normal text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10">
                      {documentOptions.map(o => <option key={o} value={o}>{o === 'all' ? `ทุก${documentTypeLabel}` : o}</option>)}
                    </select>
                  </div>
                )}

                {!hideStatus && (
                  <div>
                    <label className="text-[12px] font-medium uppercase tracking-wider text-slate-500 mb-2 block">สถานะ</label>
                    <select value={filters.status || 'all'} onChange={(e) => onChange({ status: e.target.value as SalesStatus | 'all' })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13px] font-normal text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10">
                      {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                )}

                {!hideVehicleType && (
                  <div>
                    <label className="text-[12px] font-medium uppercase tracking-wider text-slate-500 mb-2 block">ประเภทรถ</label>
                    <select value={filters.vehicleType || 'all'} onChange={(e) => onChange({ vehicleType: e.target.value as VehicleType | 'all' })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13px] font-normal text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10">
                      {vehicleTypeOpts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                )}

                {!hideVehicleCondition && (
                  <div>
                    <label className="text-[12px] font-medium uppercase tracking-wider text-slate-500 mb-2 block">สภาพรถ</label>
                    <select value={filters.vehicleCondition || 'all'} onChange={(e) => onChange({ vehicleCondition: e.target.value as VehicleCondition | 'all' })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13px] font-normal text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10">
                      {vehicleConditionOpts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                )}

                {!hideOpenForSale && (
                  <div className="sm:col-span-2">
                    <label className="text-[12px] font-medium uppercase tracking-wider text-slate-500 mb-2 block">เปิดขาย</label>
                    <select value={filters.openForSale || 'all'} onChange={(e) => onChange({ openForSale: e.target.value as SalesDashboardFilters['openForSale'] })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13px] font-normal text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10">
                      {openForSaleOptions.map(o => <option key={o} value={o}>{labelForOpenSale[o]}</option>)}
                    </select>
                  </div>
                )}

                {/* Numeric Filters */}
                {numericFilterConfig.map(config => {
                  const currentVal = filters.numericFilters?.[config.key];
                  return (
                    <div key={config.key} className="sm:col-span-2">
                      <label className="text-[12px] font-medium uppercase tracking-wider text-slate-500 mb-2 block">{config.label}</label>
                      <div className="flex gap-2">
                        <select 
                          value={currentVal?.operator || 'eq'} 
                          onChange={(e) => {
                            const newFilters = { ...filters.numericFilters };
                            if (currentVal?.value !== undefined) {
                              newFilters[config.key] = { operator: e.target.value as any, value: currentVal.value };
                              onChange({ numericFilters: newFilters });
                            } else {
                              newFilters[config.key] = { operator: e.target.value as any, value: 0 };
                              onChange({ numericFilters: newFilters });
                            }
                          }}
                          className="w-24 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13px] font-normal text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10"
                        >
                          <option value="eq">เท่ากับ</option>
                          <option value="gt">มากกว่า</option>
                          <option value="lt">น้อยกว่า</option>
                        </select>
                        <input 
                          type="number" 
                          value={currentVal?.value ?? ''} 
                          placeholder="ระบุจำนวน"
                          onChange={(e) => {
                            const newFilters = { ...filters.numericFilters };
                            if (e.target.value === '') {
                              delete newFilters[config.key];
                            } else {
                              newFilters[config.key] = { 
                                operator: currentVal?.operator || 'eq', 
                                value: Number(e.target.value) 
                              };
                            }
                            onChange({ numericFilters: newFilters });
                          }}
                          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13px] font-normal text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="sticky bottom-0 bg-white/95 backdrop-blur-sm p-5 border-t border-slate-100 flex justify-end gap-3 z-10">
                <button onClick={() => { onReset(); setIsAdvancedOpen(false); }} className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-[13px] font-bold hover:bg-slate-200 transition">
                  ล้างค่าทั้งหมด
                </button>
                <button onClick={() => setIsAdvancedOpen(false)} className="px-5 py-2.5 bg-primary-500 text-primary-text rounded-xl text-[13px] font-bold hover:bg-primary-600 shadow-sm shadow-primary-500/20 transition">
                  ดูผลลัพธ์
                </button>
              </div>
            </div>,
            document.body,
          )}
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-1">
          <BodyText as="span" className="text-xs font-medium text-slate-500 mr-1">กำลังกรองตาม:</BodyText>
          {filters.branch && filters.branch !== 'all' && (
            <BodyText as="span" className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-50 border border-primary-100 text-primary-700 rounded-lg text-xs font-medium">
              สาขา: {filters.branch} <TbX className="cursor-pointer hover:text-red-500" onClick={() => onChange({ branch: 'all' })} />
            </BodyText>
          )}
          {filters.documentType && filters.documentType !== 'all' && (
            <BodyText as="span" className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-50 border border-primary-100 text-primary-700 rounded-lg text-xs font-medium">
              {documentTypeLabel}: {filters.documentType} <TbX className="cursor-pointer hover:text-red-500" onClick={() => onChange({ documentType: 'all' })} />
            </BodyText>
          )}
          {filters.status && filters.status !== 'all' && (
            <BodyText as="span" className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-50 border border-primary-100 text-primary-700 rounded-lg text-xs font-medium">
              สถานะ: {statusOptions.find(s => s.value === filters.status)?.label || filters.status} <TbX className="cursor-pointer hover:text-red-500" onClick={() => onChange({ status: 'all' })} />
            </BodyText>
          )}
          {filters.numericFilters && Object.entries(filters.numericFilters).map(([key, filter]) => {
            const config = numericFilterConfig.find(c => c.key === key);
            if (!config) return null;
            const opLabel = filter.operator === 'gt' ? '>' : filter.operator === 'lt' ? '<' : '=';
            return (
              <BodyText key={key} as="span" className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-50 border border-primary-100 text-primary-700 rounded-lg text-xs font-medium">
                {config.label}: {opLabel} {filter.value} 
                <TbX 
                  className="cursor-pointer hover:text-red-500" 
                  onClick={() => {
                    const newFilters = { ...filters.numericFilters };
                    delete newFilters[key];
                    onChange({ numericFilters: newFilters });
                  }} 
                />
              </BodyText>
            );
          })}
          <button onClick={onReset} className="text-xs font-bold text-slate-400 hover:text-red-500 underline ml-2">
            <BodyText as="span">ล้างทั้งหมด</BodyText>
          </button>
        </div>
      )}


    </div>
  );
};
