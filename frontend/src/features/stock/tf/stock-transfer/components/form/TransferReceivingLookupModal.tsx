import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { DataGrid } from '@/components';
import type { StockTransferItem, TransferVehicle } from '@/regionAPI/st/st_stock_transfer/types';
import { TbChecklist, TbChevronLeft, TbChevronRight, TbFileDescription, TbFilter, TbMotorbike, TbSearch, TbX } from 'react-icons/tb';
import { formatDateCE } from '@/regionAPI/shared/formatDate';
import InlineCreateSelect, { type SelectOption } from '@/components/forms/InlineCreateSelect';
import {
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';

const LOOKUP_VEHICLE_ALL_COLUMN_KEYS = ['chassis_no', 'brand', 'model_desc', 'transfer_status'];
const LOOKUP_VEHICLE_DEFAULT_VISIBLE_KEYS = [...LOOKUP_VEHICLE_ALL_COLUMN_KEYS];

export type TransferReceivingLookupItem = StockTransferItem & {
  from_branch_name?: string;
  from_warehouse_name?: string;
  to_branch_name?: string;
  to_warehouse_name?: string;
  status_label?: string;
};

interface TransferReceivingLookupModalProps {
  open: boolean;
  data: TransferReceivingLookupItem[];
  onSelect: (item: TransferReceivingLookupItem) => void;
  onClose: () => void;
}

const routeLabel = (branch?: string, warehouse?: string) =>
  [branch, warehouse].filter(Boolean).join(' / ') || '-';

const ITEMS_PER_PAGE = 4;
const FILTER_COMBOBOX_TRIGGER_CLASS =
  '!h-[42px] !rounded-xl !border-slate-200 !bg-white !text-[13px] !font-normal !text-slate-700';

export default function TransferReceivingLookupModal({
  open,
  data,
  onSelect,
  onClose,
}: TransferReceivingLookupModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [listPage, setListPage] = useState(1);
  const [fromBranchFilter, setFromBranchFilter] = useState('');
  const [fromWarehouseFilter, setFromWarehouseFilter] = useState('');
  const [toBranchFilter, setToBranchFilter] = useState('');
  const [toWarehouseFilter, setToWarehouseFilter] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterDropdownRef = useRef<HTMLDivElement | null>(null);

  const activeFilterCount = [
    fromBranchFilter,
    fromWarehouseFilter,
    toBranchFilter,
    toWarehouseFilter,
  ].filter(Boolean).length;

  const fromBranchOptions = useMemo(
    () =>
      Array.from(new Set(data.map((item) => item.from_branch_name).filter(Boolean) as string[]))
        .sort()
        .map((option) => ({ value: option, label: option }) satisfies SelectOption),
    [data],
  );
  const fromWarehouseOptions = useMemo(
    () =>
      Array.from(new Set(data.map((item) => item.from_warehouse_name).filter(Boolean) as string[]))
        .sort()
        .map((option) => ({ value: option, label: option }) satisfies SelectOption),
    [data],
  );
  const toBranchOptions = useMemo(
    () =>
      Array.from(new Set(data.map((item) => item.to_branch_name).filter(Boolean) as string[]))
        .sort()
        .map((option) => ({ value: option, label: option }) satisfies SelectOption),
    [data],
  );
  const toWarehouseOptions = useMemo(
    () =>
      Array.from(new Set(data.map((item) => item.to_warehouse_name).filter(Boolean) as string[]))
        .sort()
        .map((option) => ({ value: option, label: option }) satisfies SelectOption),
    [data],
  );

  const filteredData = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return data.filter((item) => {
      const fromRoute = routeLabel(item.from_branch_name, item.from_warehouse_name).toLowerCase();
      const toRoute = routeLabel(item.to_branch_name, item.to_warehouse_name).toLowerCase();
      const matchesSearch = !term || (
        item.transfer_no.toLowerCase().includes(term) ||
        fromRoute.includes(term) ||
        toRoute.includes(term) ||
        (item.transfer_staff_id || '').toLowerCase().includes(term)
      );

      return (
        matchesSearch &&
        (!fromBranchFilter || item.from_branch_name === fromBranchFilter) &&
        (!fromWarehouseFilter || item.from_warehouse_name === fromWarehouseFilter) &&
        (!toBranchFilter || item.to_branch_name === toBranchFilter) &&
        (!toWarehouseFilter || item.to_warehouse_name === toWarehouseFilter)
      );
    });
  }, [data, searchTerm, fromBranchFilter, fromWarehouseFilter, toBranchFilter, toWarehouseFilter]);

  useEffect(() => {
    if (!open) return;
    setSearchTerm('');
    setSelectedId(data[0]?.id ?? null);
    setListPage(1);
    setFromBranchFilter('');
    setFromWarehouseFilter('');
    setToBranchFilter('');
    setToWarehouseFilter('');
    setIsFilterOpen(false);
  }, [open, data]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!isFilterOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const inlineSelectPortal = document.getElementById('inline-select-portal-container');
      if (
        !filterDropdownRef.current?.contains(event.target as Node) &&
        !inlineSelectPortal?.contains(event.target as Node)
      ) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isFilterOpen]);

  useEffect(() => {
    if (!open) return;
    if (filteredData.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!filteredData.some((item) => item.id === selectedId)) {
      setSelectedId(filteredData[0]?.id ?? null);
    }
  }, [open, filteredData, selectedId]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (listPage > totalPages) {
      setListPage(totalPages);
    }
  }, [listPage, totalPages]);

  useEffect(() => {
    setListPage(1);
  }, [searchTerm, fromBranchFilter, fromWarehouseFilter, toBranchFilter, toWarehouseFilter]);

  useEffect(() => {
    if (selectedId == null) return;
    const index = filteredData.findIndex((item) => item.id === selectedId);
    if (index < 0) return;
    const page = Math.floor(index / ITEMS_PER_PAGE) + 1;
    setListPage((prev) => (prev === page ? prev : page));
  }, [selectedId, filteredData]);

  const paginatedData = useMemo(() => {
    const start = (listPage - 1) * ITEMS_PER_PAGE;
    return filteredData.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredData, listPage]);

  const selectedItem = filteredData.find((item) => item.id === selectedId) ?? null;

  const vehicleColumnDefs = [
    {
      key: 'chassis_no',
      header: 'เลขตัวถัง',
      render: (vehicle: TransferVehicle) => <span className="font-medium text-slate-800">{vehicle.chassis_no || '-'}</span>,
    },
    {
      key: 'brand',
      header: 'ยี่ห้อ',
      render: (vehicle: TransferVehicle) => <span className="text-slate-700">{vehicle.brand || '-'}</span>,
    },
    {
      key: 'model_desc',
      header: 'รุ่น',
      render: (vehicle: TransferVehicle) => <span className="text-slate-700">{vehicle.model_desc || vehicle.model_name || '-'}</span>,
    },
    {
      key: 'transfer_status',
      header: 'สถานะ',
      render: (vehicle: TransferVehicle) => <span className="text-slate-500">{vehicle.transfer_status || '-'}</span>,
    },
  ];

  const {
    visibleColumns: visibleVehicleColumns,
    handleColumnOrderChange: handleVehicleColumnOrderChange,
    columnPickerProps: vehicleColumnPickerProps,
  } = useStockTableColumns(vehicleColumnDefs, {
    allKeys: LOOKUP_VEHICLE_ALL_COLUMN_KEYS,
    defaultVisibleKeys: LOOKUP_VEHICLE_DEFAULT_VISIBLE_KEYS,
    storageKey: 'stock.transfer.receivingLookup.vehicleColumns',
  });

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-[1320px] h-[calc(100vh-2rem)] max-h-[940px] bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary-50 rounded-xl border border-primary-100/50 text-primary-500">
              <TbFileDescription size={24} />
            </div>
            <div>
              <SectionTitle as="h3" className="text-lg font-bold text-slate-800 tracking-tight">
                เลือกใบโอนย้ายที่รอรับเข้า
              </SectionTitle>
              <BodyText className="text-[13px] font-semibold text-slate-500 mt-0.5">
                ดูรายละเอียดและเลือกรับเข้าได้จากหน้าต่างเดียว
              </BodyText>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <TbX size={18} />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-slate-100 bg-white shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="relative max-w-md flex-1">
              <TbSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ค้นหาเลขที่ใบโอน, ต้นทาง, ปลายทาง..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-[13px] font-normal text-slate-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 outline-none transition-all"
              />
            </div>

            <div ref={filterDropdownRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsFilterOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <TbFilter size={16} />
                <span>กรอง</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-primary-500 px-1 text-[10px] font-semibold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {isFilterOpen && (
                <div className="absolute right-0 top-[calc(100%+8px)] z-20 w-[min(520px,calc(100vw-3rem))] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <BodyText className="text-sm font-semibold text-slate-700">ตัวกรองรายการรอรับเข้า</BodyText>
                    <button
                      type="button"
                      onClick={() => setIsFilterOpen(false)}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <TbX size={16} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mt-3">
                    <InlineCreateSelect
                      options={fromBranchOptions}
                      value={fromBranchFilter}
                      onChange={(value) => setFromBranchFilter(String(value || ''))}
                      placeholder="ทุกสาขาต้นทาง"
                      noCreate
                      triggerClassName={FILTER_COMBOBOX_TRIGGER_CLASS}
                    />
                    <InlineCreateSelect
                      options={fromWarehouseOptions}
                      value={fromWarehouseFilter}
                      onChange={(value) => setFromWarehouseFilter(String(value || ''))}
                      placeholder="ทุกคลังต้นทาง"
                      noCreate
                      triggerClassName={FILTER_COMBOBOX_TRIGGER_CLASS}
                    />
                    <InlineCreateSelect
                      options={toBranchOptions}
                      value={toBranchFilter}
                      onChange={(value) => setToBranchFilter(String(value || ''))}
                      placeholder="ทุกสาขาปลายทาง"
                      noCreate
                      triggerClassName={FILTER_COMBOBOX_TRIGGER_CLASS}
                    />
                    <InlineCreateSelect
                      options={toWarehouseOptions}
                      value={toWarehouseFilter}
                      onChange={(value) => setToWarehouseFilter(String(value || ''))}
                      placeholder="ทุกคลังปลายทาง"
                      noCreate
                      triggerClassName={FILTER_COMBOBOX_TRIGGER_CLASS}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFromBranchFilter('');
                        setFromWarehouseFilter('');
                        setToBranchFilter('');
                        setToWarehouseFilter('');
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-[13px] font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      ล้างตัวกรอง
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFilterOpen(false)}
                      className="px-3 py-2 rounded-xl bg-primary-600 text-[13px] font-medium text-white hover:bg-primary-700 transition-colors"
                    >
                      เสร็จสิ้น
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="min-h-0 border-r border-slate-200 flex flex-col">
            <div className="px-6 py-3 bg-slate-50/60 border-b border-slate-100 shrink-0 flex items-center justify-between gap-3">
              <BodyText className="text-sm font-semibold text-slate-700">
                รายการรอรับเข้า {filteredData.length.toLocaleString('th-TH')} ใบ
              </BodyText>
              {filteredData.length > ITEMS_PER_PAGE && (
                <div className="flex items-center gap-2 shrink-0">
                  <BodyText className="text-xs font-medium text-slate-500">
                    {listPage}/{totalPages}
                  </BodyText>
                  <button
                    type="button"
                    onClick={() => setListPage((prev) => Math.max(1, prev - 1))}
                    disabled={listPage <= 1}
                    className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                    aria-label="หน้าก่อนหน้า"
                  >
                    <TbChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setListPage((prev) => Math.min(totalPages, prev + 1))}
                    disabled={listPage >= totalPages}
                    className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                    aria-label="หน้าถัดไป"
                  >
                    <TbChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              {filteredData.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-6 text-slate-400">
                  <TbChecklist size={40} className="mb-3 opacity-40" />
                  <BodyText className="text-sm font-semibold text-slate-600">ไม่พบใบโอนย้ายที่รอรับเข้า</BodyText>
                  <BodyText className="text-xs text-slate-500 mt-1">ลองเปลี่ยนคำค้นหาหรือกลับมาตรวจสอบภายหลัง</BodyText>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {paginatedData.map((item) => {
                    const isActive = item.id === selectedItem?.id;
                    return (
                      <div
                        key={item.id}
                        className={`px-6 py-4 transition-colors ${isActive ? 'bg-primary-50/60' : 'hover:bg-slate-50/70'}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <button
                            type="button"
                            onClick={() => setSelectedId(item.id)}
                            className="flex-1 min-w-0 text-left"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <BodyText className="text-sm font-bold text-slate-800">{item.transfer_no}</BodyText>
                              <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-100 text-[11px] font-bold">
                                {item.status_label || 'ยังไม่ดำเนินการ'}
                              </span>
                            </div>
                            <BodyText className="text-xs text-slate-500 mt-1">
                              วันที่โอนย้าย: {item.transfer_date ? formatDateCE(item.transfer_date) : '-'}
                            </BodyText>
                            <BodyText className="text-xs text-slate-600 mt-2">
                              ต้นทาง: {routeLabel(item.from_branch_name, item.from_warehouse_name)}
                            </BodyText>
                            <BodyText className="text-xs text-slate-600 mt-1">
                              ปลายทาง: {routeLabel(item.to_branch_name, item.to_warehouse_name)}
                            </BodyText>
                          </button>

                          <div className="shrink-0 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedId(item.id)}
                              className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
                            >
                              ดูรายละเอียด
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onSelect(item);
                                onClose();
                              }}
                              className="px-3 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 text-xs font-semibold transition-colors"
                            >
                              เลือกใบ
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="min-h-0 flex flex-col bg-slate-50/40">
            <div className="px-6 py-3 bg-white border-b border-slate-100 shrink-0">
              <BodyText className="text-sm font-semibold text-slate-700">รายละเอียดใบโอนย้าย</BodyText>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden p-6">
              {selectedItem ? (
                <div className="h-full min-h-0 flex flex-col gap-4">
                  <div className="shrink-0 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <BodyText className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                          เลขที่ใบโอนย้าย
                        </BodyText>
                        <BodyText className="text-sm font-bold text-slate-800 mt-1 break-all">
                          {selectedItem.transfer_no}
                        </BodyText>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                          วันที่โอน: {selectedItem.transfer_date ? formatDateCE(selectedItem.transfer_date) : '-'}
                        </span>
                        <span className="inline-flex items-center rounded-lg border border-primary-100 bg-primary-50 px-2.5 py-1 text-[11px] font-semibold text-primary-700">
                          {(selectedItem.vehicles || []).length.toLocaleString('th-TH')} คัน
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5">
                        <BodyText className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                          ต้นทาง
                        </BodyText>
                        <BodyText className="text-sm font-medium text-slate-800 mt-1 leading-5">
                          {routeLabel(selectedItem.from_branch_name, selectedItem.from_warehouse_name)}
                        </BodyText>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5">
                        <BodyText className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                          ปลายทาง
                        </BodyText>
                        <BodyText className="text-sm font-medium text-slate-800 mt-1 leading-5">
                          {routeLabel(selectedItem.to_branch_name, selectedItem.to_warehouse_name)}
                        </BodyText>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                      <BodyText className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        พนักงานที่โอน
                      </BodyText>
                      <BodyText className="text-sm font-medium text-slate-800 break-words">
                        {selectedItem.transfer_staff_id || '-'}
                      </BodyText>
                    </div>
                  </div>

                  <div className="min-h-0 flex-1 rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
                    <div className="shrink-0 px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <TbMotorbike size={18} className="text-primary-500" />
                        <BodyText className="text-sm font-semibold text-slate-700">รายการรถในใบโอนย้าย</BodyText>
                      </div>
                      <StockColumnPicker {...vehicleColumnPickerProps} />
                    </div>
                    <div className="flex-1 min-h-0 overflow-y-auto">
                      <DataGrid<TransferVehicle>
                        columns={visibleVehicleColumns}
                        data={selectedItem.vehicles}
                        enableColumnReorder
                        onColumnOrderChange={handleVehicleColumnOrderChange}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center px-6 text-slate-400">
                  <TbFileDescription size={40} className="mb-3 opacity-40" />
                  <BodyText className="text-sm font-semibold text-slate-600">เลือกใบโอนย้ายเพื่อดูรายละเอียด</BodyText>
                  <BodyText className="text-xs text-slate-500 mt-1">ข้อมูลต้นทาง ปลายทาง และรายการรถจะแสดงทางด้านขวา</BodyText>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

