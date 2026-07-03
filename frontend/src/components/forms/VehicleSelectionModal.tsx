import React, { useState, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { TbX, TbChevronLeft, TbSearch, TbMotorbike, TbBuildingWarehouse, TbLayoutGrid, TbList, TbGauge, TbTrash } from 'react-icons/tb';
import { DataGrid } from '../data-display';
import { Alert } from '@/utils/sweetalert';

interface WarehouseItem {
  id: number;
  warehouse_name: string;
}

interface VehicleItem {
  id: number | string;
  chassis_no?: string;
  brand?: string;
  model_name?: string;
  type_code?: string;
  engine_size?: string | number;
  color?: string;
  transfer_status?: string;
  warehouse_id?: number;
  from_warehouse_id?: number;
  condition?: string;
}

interface VehicleSelectionModalProps {
  open: boolean;
  onClose: () => void;
  warehouses: WarehouseItem[];
  allVehicles: VehicleItem[];
  selectedVehicleIds: (number | string)[];
  onVehiclesSelected: (vehicleIds: (number | string)[]) => void;
  fromBranchName?: string;
  /** เลขตัวถังที่มีในใบเรียกเก็บแล้ว — ห้ามเลือกซ้ำ */
  recallChassis?: string[];
  /** เลขตัวถังที่มีในรายการเพิ่มเองแล้ว */
  addedChassis?: string[];
}

export default function VehicleSelectionModal({
  open,
  onClose,
  warehouses,
  allVehicles,
  selectedVehicleIds,
  onVehiclesSelected,
  fromBranchName,
  recallChassis = [],
  addedChassis = [],
}: VehicleSelectionModalProps) {
  const [step, setStep] = useState<'warehouse' | 'vehicle'>('warehouse');
  const [warehouseViewMode, setWarehouseViewMode] = useState<'grid' | 'list'>('list');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Local state for selections while in the modal
  const [localSelectedIds, setLocalSelectedIds] = useState<Set<number | string>>(new Set(selectedVehicleIds));

  // Column Picker state
  const [showColPicker, setShowColPicker] = useState(false);
  const colPickerRef = React.useRef<HTMLDivElement>(null);
  
  const colKeys = ['select', 'brand', 'model_name', 'type_code', 'color', 'cc', 'chassis', 'status'];
  const colLabels = ['เลือก', 'ยี่ห้อ', 'รุ่น', 'แบบ', 'สี', 'CC', 'เลขตัวถัง', 'สถานะโอนย้าย'];
  const [visibleCols, setVisibleCols] = useState<Set<string>>(new Set(colKeys));

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (colPickerRef.current && !colPickerRef.current.contains(e.target as Node)) {
        setShowColPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Reset state when opened
  React.useEffect(() => {
    if (open) {
      setStep('warehouse');
      setSelectedWarehouseId(null);
      setSearchTerm('');
      setLocalSelectedIds(new Set(selectedVehicleIds));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const warehouseVehicles = useMemo(() => {
    if (!selectedWarehouseId) return [];
    return allVehicles.filter(v => {
      const vWhId = Number(v.warehouse_id || v.from_warehouse_id);
      return vWhId === selectedWarehouseId;
    });
  }, [allVehicles, selectedWarehouseId]);

  const displayedVehicles = useMemo(() => {
    if (!searchTerm) return warehouseVehicles;
    const lower = searchTerm.toLowerCase();
    return warehouseVehicles.filter(v => 
      (v.chassis_no || '').toLowerCase().includes(lower) ||
      (v.model_name || '').toLowerCase().includes(lower)
    );
  }, [warehouseVehicles, searchTerm]);

  const recallChassisSet = useMemo(
    () => new Set(recallChassis.map((c) => c.toUpperCase())),
    [recallChassis],
  );
  const addedChassisSet = useMemo(
    () => new Set(addedChassis.map((c) => c.toUpperCase())),
    [addedChassis],
  );

  const isChassisBlocked = useCallback(
    (chassis?: string, vehicleId?: number | string) => {
      const ch = chassis?.toUpperCase() || '';
      if (!ch) return false;
      if (recallChassisSet.has(ch)) return true;
      if (addedChassisSet.has(ch)) {
        // รถที่เคยเลือกจาก picker แล้ว — อนุญาตให้เลือก/ยกเลิกใน modal ได้
        if (vehicleId != null && selectedVehicleIds.some((id) => String(id) === String(vehicleId))) {
          return false;
        }
        return true;
      }
      return false;
    },
    [recallChassisSet, addedChassisSet, selectedVehicleIds],
  );

  const warnChassisBlocked = useCallback(
    (vehicle: VehicleItem) => {
      const ch = vehicle.chassis_no?.toUpperCase() || '';
      if (!ch) return;
      if (recallChassisSet.has(ch)) {
        void Alert.warning(
          'เลขตัวถังซ้ำกับใบเรียกเก็บ',
          `เลขตัวถัง ${vehicle.chassis_no} มีในใบเรียกเก็บแล้ว ไม่สามารถเลือกซ้ำได้`,
        );
        return;
      }
      if (addedChassisSet.has(ch)) {
        void Alert.warning('เลขตัวถังซ้ำ', `เลขตัวถัง ${vehicle.chassis_no} มีในรายการแล้ว`);
      }
    },
    [recallChassisSet, addedChassisSet],
  );

  const handleToggleVehicle = (id: number | string) => {
    const vehicle = allVehicles.find((v) => v.id === id);
    if (!vehicle) return;

    const next = new Set(localSelectedIds);
    const isDeselecting = next.has(id);

    if (!isDeselecting) {
      if (isChassisBlocked(vehicle.chassis_no, vehicle.id)) {
        warnChassisBlocked(vehicle);
        return;
      }
      next.add(id);
    } else {
      next.delete(id);
    }
    setLocalSelectedIds(next);
  };

  const isVehicleLocked = useCallback(
    (v: VehicleItem) =>
      v.transfer_status === 'Pending' ||
      v.transfer_status === 'รอโอนย้าย' ||
      !!(v as { contract_no?: string }).contract_no,
    [],
  );

  const canSelectVehicle = useCallback(
    (v: VehicleItem) => {
      if (isVehicleLocked(v) && !localSelectedIds.has(v.id)) return false;
      if (isChassisBlocked(v.chassis_no, v.id) && !localSelectedIds.has(v.id)) return false;
      return true;
    },
    [isVehicleLocked, isChassisBlocked, localSelectedIds],
  );

  const selectableDisplayedVehicles = useMemo(
    () => displayedVehicles.filter(canSelectVehicle),
    [displayedVehicles, canSelectVehicle],
  );

  const allDisplayedSelected = useMemo(
    () =>
      selectableDisplayedVehicles.length > 0 &&
      selectableDisplayedVehicles.every((v) => localSelectedIds.has(v.id)),
    [selectableDisplayedVehicles, localSelectedIds],
  );

  const someDisplayedSelected = useMemo(
    () => displayedVehicles.some((v) => localSelectedIds.has(v.id)),
    [displayedVehicles, localSelectedIds],
  );

  const selectAllRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someDisplayedSelected && !allDisplayedSelected;
    }
  }, [someDisplayedSelected, allDisplayedSelected]);

  const handleToggleSelectAllDisplayed = useCallback(() => {
    const next = new Set(localSelectedIds);
    if (allDisplayedSelected) {
      displayedVehicles.forEach((v) => next.delete(v.id));
    } else {
      selectableDisplayedVehicles.forEach((v) => next.add(v.id));
    }
    setLocalSelectedIds(next);
  }, [allDisplayedSelected, displayedVehicles, selectableDisplayedVehicles, localSelectedIds]);

  const selectedVehiclesList = useMemo(
    () => allVehicles.filter((v) => localSelectedIds.has(v.id)),
    [allVehicles, localSelectedIds],
  );

  const resolveWarehouseName = useCallback(
    (v: VehicleItem) => {
      const wId = Number(v.warehouse_id || v.from_warehouse_id);
      return warehouses.find((w) => w.id === wId)?.warehouse_name || '-';
    },
    [warehouses],
  );

  const handleConfirmWarehouseStep = () => {
    setStep('warehouse');
    setSearchTerm('');
    setSelectedWarehouseId(null);
  };

  const handleFinishAll = () => {
    if (localSelectedIds.size === 0) {
      void Alert.warning('ยังไม่ได้เลือกรถ', 'กรุณาเลือกรถจากคลังก่อนกดเสร็จสิ้น');
      return;
    }
    onVehiclesSelected(Array.from(localSelectedIds));
    onClose();
  };

  if (!open) return null;

  const selectedPanel = (
    <aside className="w-72 shrink-0 border-l border-slate-200 bg-white flex flex-col min-h-0">
      <div className="px-4 py-3 border-b border-slate-100 bg-primary-50/40 flex items-center justify-between shrink-0">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <TbMotorbike className="text-primary-500 shrink-0" size={18} />
          <span className="truncate">รายการที่เลือก</span>
          <span className="text-primary-600 shrink-0">({selectedVehiclesList.length})</span>
        </h3>
        {selectedVehiclesList.length > 0 && (
          <button
            type="button"
            onClick={() => setLocalSelectedIds(new Set())}
            className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors shrink-0"
          >
            ล้าง
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto min-h-0">
        {selectedVehiclesList.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-400">
            <TbMotorbike size={28} className="mx-auto mb-2 opacity-30" />
            <p>ยังไม่ได้เลือกรถ</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {selectedVehiclesList.map((v) => (
              <div
                key={String(v.id)}
                className="px-3 py-2.5 flex items-start gap-2 hover:bg-slate-50/80 group"
              >
                <div className="flex-1 min-w-0 text-xs">
                  <p className="font-mono font-semibold text-slate-800 truncate">
                    {v.chassis_no || '-'}
                  </p>
                  <p className="text-slate-600 truncate mt-0.5">
                    {[v.brand, v.model_name].filter(Boolean).join(' ') || '-'}
                  </p>
                  <p className="text-slate-400 truncate mt-0.5">
                    {[v.color, resolveWarehouseName(v)].filter((x) => x && x !== '-').join(' • ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleVehicle(v.id)}
                  className="shrink-0 p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                  title="นำออกจากรายการที่เลือก"
                >
                  <TbTrash size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-6xl max-h-[90vh] min-h-[550px] flex flex-col overflow-hidden relative z-10">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            {step === 'vehicle' && (
              <button 
                onClick={() => setStep('warehouse')}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500"
              >
                <TbChevronLeft size={20} />
              </button>
            )}
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                {step === 'warehouse' ? 'เลือกคลังต้นทาง' : 'เลือกรถที่ต้องการโอน'}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {fromBranchName ? `สาขา: ${fromBranchName}` : 'เลือกข้อมูลที่ต้องการ'}
                {step === 'vehicle' && selectedWarehouseId && (
                  <> <span className="mx-1">•</span> คลัง: {warehouses.find(w => w.id === selectedWarehouseId)?.warehouse_name} </>
                )}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl">
            <TbX size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex flex-row min-h-0 bg-slate-50/50">
          <div className="flex-1 min-w-0 overflow-hidden flex flex-col">
          {step === 'warehouse' ? (
            <div className="p-6 overflow-y-auto bg-slate-50 flex-1 min-h-0">
              {/* Mini Dashboard */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 relative overflow-hidden">
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <TbBuildingWarehouse size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-0.5">คลังทั้งหมด</p>
                    <p className="text-xl font-bold text-slate-800 leading-none">{warehouses.length}</p>
                  </div>
                  <div className="absolute right-0 bottom-0 opacity-5 text-blue-900 transform translate-x-2 translate-y-2">
                    <TbBuildingWarehouse size={64} />
                  </div>
                </div>
                
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 relative overflow-hidden">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <TbMotorbike size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-0.5">รถรวมทั้งหมด</p>
                    <p className="text-xl font-bold text-slate-800 leading-none">{allVehicles.length}</p>
                  </div>
                  <div className="absolute right-0 bottom-0 opacity-5 text-indigo-900 transform translate-x-2 translate-y-2">
                    <TbMotorbike size={64} />
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 relative overflow-hidden">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <TbGauge size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-0.5">รถใหม่ (มือ 1)</p>
                    <p className="text-xl font-bold text-slate-800 leading-none">{allVehicles.filter(v => v.condition === 'รถใหม่').length}</p>
                  </div>
                  <div className="absolute right-0 bottom-0 opacity-5 text-emerald-900 transform translate-x-2 translate-y-2">
                    <TbGauge size={64} />
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 relative overflow-hidden">
                  <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <TbMotorbike size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-0.5">รถมือสอง (มือ 2)</p>
                    <p className="text-xl font-bold text-slate-800 leading-none">{allVehicles.filter(v => v.condition !== 'รถใหม่').length}</p>
                  </div>
                  <div className="absolute right-0 bottom-0 opacity-5 text-amber-900 transform translate-x-2 translate-y-2">
                    <TbMotorbike size={64} />
                  </div>
                </div>
              </div>

              {/* Toolbar */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <TbBuildingWarehouse className="text-primary-500" size={18} />
                  เลือกคลังที่ต้องการโอนรถ
                </h3>
                <div className="bg-white border border-slate-200 rounded-lg p-0.5 flex items-center shadow-sm">
                  <button 
                    onClick={() => setWarehouseViewMode('grid')}
                    className={`p-1.5 rounded-md ${warehouseViewMode === 'grid' ? 'bg-primary-50 text-primary-600 shadow-sm' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                    title="Grid View"
                  >
                    <TbLayoutGrid size={16} />
                  </button>
                  <button 
                    onClick={() => setWarehouseViewMode('list')}
                    className={`p-1.5 rounded-md ${warehouseViewMode === 'list' ? 'bg-primary-50 text-primary-600 shadow-sm' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                    title="List View"
                  >
                    <TbList size={16} />
                  </button>
                </div>
              </div>

              {/* Warehouse List */}
              <div className={warehouseViewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 gap-4" : "flex flex-col gap-3"}>
                {warehouses.length > 0 ? (
                  warehouses.map(wh => {
                    const count = allVehicles.filter(v => Number(v.warehouse_id || v.from_warehouse_id) === wh.id).length;
                    const selectedCount = allVehicles.filter(v => Number(v.warehouse_id || v.from_warehouse_id) === wh.id && localSelectedIds.has(v.id)).length;
                    
                    if (warehouseViewMode === 'grid') {
                      return (
                        <div 
                          key={wh.id}
                          onClick={() => {
                            setSelectedWarehouseId(wh.id);
                            setStep('vehicle');
                          }}
                          className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-primary-300 hover:ring-2 hover:ring-primary-500/10 cursor-pointer flex flex-col group relative overflow-hidden"
                        >
                          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary-50 to-white rounded-bl-[100px] -z-0 opacity-50 group-hover:opacity-100"></div>
                          
                          <div className="p-5 flex items-start justify-between z-10">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-500 group-hover:border-primary-100">
                                <TbBuildingWarehouse size={20} />
                              </div>
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-800 group-hover:text-primary-700 text-sm">{wh.warehouse_name}</span>
                                <span className="text-xs text-slate-500 mt-0.5">รหัส: {wh.id}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="px-5 py-3 border-t border-slate-50 bg-slate-50/50 flex items-center justify-between mt-auto z-10 group-hover:bg-primary-50/30">
                            <div className="flex items-center gap-1.5 text-slate-600">
                              <TbMotorbike size={16} className="opacity-70" />
                              <span className="text-xs font-semibold">รถทั้งหมด {count} คัน</span>
                            </div>
                            
                            {selectedCount > 0 ? (
                              <div className="bg-primary-500 text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-sm">
                                เลือกแล้ว {selectedCount}
                              </div>
                            ) : (
                              <div className="text-[10px] font-semibold text-slate-400 group-hover:text-primary-500 flex items-center gap-1">
                                เลือกคลังนี้ <TbChevronLeft className="rotate-180" size={12} />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }

                    // List View
                    return (
                      <div 
                        key={wh.id}
                        onClick={() => {
                          setSelectedWarehouseId(wh.id);
                          setStep('vehicle');
                        }}
                        className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-primary-300 cursor-pointer flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-500 group-hover:border-primary-100">
                            <TbBuildingWarehouse size={20} />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-800 group-hover:text-primary-700 text-sm">{wh.warehouse_name}</span>
                            <span className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                              <span>รหัส: {wh.id}</span>
                              <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                              <span className="flex items-center gap-1"><TbMotorbike size={12}/> {count} คัน</span>
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 pr-2">
                          {selectedCount > 0 && (
                            <div className="bg-primary-50 text-primary-600 px-3 py-1 rounded-lg text-xs font-bold border border-primary-100">
                              เลือกแล้ว {selectedCount} คัน
                            </div>
                          )}
                          <TbChevronLeft className="rotate-180 text-slate-300 group-hover:text-primary-400" size={20} />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-2 py-12 flex flex-col items-center justify-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-300">
                    <TbBuildingWarehouse size={40} className="mb-3 opacity-30" />
                    <p className="font-semibold text-slate-600">ไม่พบคลังสินค้าในสาขานี้</p>
                    <p className="text-sm text-slate-400 mt-1">กรุณาลองเลือกสาขาอื่น</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <div className="px-6 py-3 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                      type="text" 
                      placeholder="ค้นหาเลขตัวถัง, รุ่น..." 
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-primary-500 w-64"
                    />
                  </div>
                  
                  <div className="relative" ref={colPickerRef}>
                    <button 
                      type="button"
                      onClick={() => setShowColPicker(!showColPicker)}
                      className="px-3 py-1.5 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 font-medium text-sm flex items-center gap-2"
                    >
                      เลือกคอลัมน์
                    </button>
                    {showColPicker && (
                      <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 z-50 py-2">
                        <div className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-2">แสดงคอลัมน์</div>
                        {colKeys.map((k, idx) => (
                          <label key={k} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 cursor-pointer text-sm text-slate-700">
                            <input 
                              type="checkbox" 
                              checked={visibleCols.has(k)}
                              disabled={k === 'select' || k === 'chassis'} 
                              onChange={(e) => {
                                const next = new Set(visibleCols);
                                if (e.target.checked) next.add(k);
                                else next.delete(k);
                                setVisibleCols(next);
                              }}
                              className="rounded text-primary-500 focus:ring-primary-500 border-slate-300 disabled:opacity-50"
                            />
                            {colLabels[idx]}
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-sm font-medium text-slate-600">
                  เลือกรถแล้ว: <span className="text-primary-600 font-bold">{localSelectedIds.size}</span> คัน
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4">
                <DataGrid
                  columns={[
                    {
                      key: 'select',
                      sortable: false,
                      header: (
                        <input
                          ref={selectAllRef}
                          type="checkbox"
                          checked={allDisplayedSelected}
                          disabled={selectableDisplayedVehicles.length === 0}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleToggleSelectAllDisplayed();
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                          title="เลือกทั้งหมด"
                        />
                      ),
                      align: 'center',
                      width: '50px',
                      render: (v) => {
                        const isLocked = isVehicleLocked(v);
                        const isBlocked = isChassisBlocked(v.chassis_no, v.id);
                        if ((isLocked || isBlocked) && !localSelectedIds.has(v.id)) {
                          return (
                            <input
                              type="checkbox"
                              disabled
                              className="w-4 h-4 rounded border-slate-300 text-slate-300 cursor-not-allowed"
                              title={isBlocked ? 'เลขตัวถังซ้ำกับรายการที่มีอยู่' : undefined}
                            />
                          );
                        }
                        return (
                          <input
                            type="checkbox"
                            checked={localSelectedIds.has(v.id)}
                            onChange={(e) => {
                              e.stopPropagation();
                              handleToggleVehicle(v.id);
                            }}
                            className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                          />
                        );
                      }
                    },
                    { key: 'brand', header: 'ยี่ห้อ' },
                    { key: 'model_name', header: 'รุ่น' },
                    { key: 'type_code', header: 'แบบ', render: (v) => v.type_code || '-' },
                    { key: 'color', header: 'สี' },
                    { key: 'cc', header: 'CC', render: (v) => v.engine_size ? `${v.engine_size} CC` : '-' },
                    { key: 'chassis', header: 'เลขตัวถัง', render: (v) => v.chassis_no },
                    { 
                      key: 'status', 
                      header: 'สถานะโอนย้าย',
                      align: 'center',
                      render: (v) => {
                        const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
                        const isSold = !!(v as any).contract_no;
                        
                        if (isSold) return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700 whitespace-nowrap">ขายแล้ว</span>;
                        if (isPending) return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-indigo-100 text-indigo-700 whitespace-nowrap">รอโอนย้าย</span>;
                        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-700 whitespace-nowrap">พร้อมขาย</span>;
                      }
                    }
                  ].filter(c => visibleCols.has(c.key))}
                  data={displayedVehicles}
                  pagination={true}
                  pageSize={15}
                  emptyMessage={
                    <div className="py-12 flex flex-col items-center justify-center text-slate-400">
                      <TbMotorbike size={32} className="mb-2 opacity-50" />
                      <p>ไม่พบรายการรถในคลังนี้</p>
                    </div>
                  }
                  rowClassName={(v) => {
                    const isLocked = isVehicleLocked(v);
                    const isBlocked = isChassisBlocked(v.chassis_no, v.id);
                    if ((isLocked || isBlocked) && !localSelectedIds.has(v.id)) return 'opacity-50 bg-slate-50';
                    return 'hover:bg-slate-50 cursor-pointer';
                  }}
                  onRowClick={(v) => {
                    const isLocked = isVehicleLocked(v);
                    const isBlocked = isChassisBlocked(v.chassis_no, v.id);
                    if (isLocked && !localSelectedIds.has(v.id)) return;
                    if (isBlocked && !localSelectedIds.has(v.id)) {
                      warnChassisBlocked(v);
                      return;
                    }
                    handleToggleVehicle(v.id);
                  }}
                />
              </div>
            </div>
          )}
          </div>
          {selectedPanel}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-white flex justify-between items-center">
          <div>
            {step === 'vehicle' ? (
              <span className="text-sm text-slate-500">
                กดยืนยันเพื่อกลับเลือกคลังอื่น — รถจะถูกเพิ่มเมื่อกดเสร็จสิ้นการเลือกรถทั้งหมด
              </span>
            ) : (
              <span className="text-sm text-slate-500">
                เลือกรถจากแต่ละคลังแล้วกดเสร็จสิ้นเพื่อเพิ่มลงรายการโอนย้าย
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
            >
              ยกเลิก
            </button>
            {step === 'vehicle' && (
              <button
                onClick={handleConfirmWarehouseStep}
                className="px-6 py-2 text-sm font-semibold text-white bg-primary-600 rounded-xl hover:bg-primary-700 shadow-sm transition-colors"
              >
                ยืนยันการเลือกรถ
              </button>
            )}
            {step === 'warehouse' && (
              <button
                onClick={handleFinishAll}
                disabled={localSelectedIds.size === 0}
                className="px-6 py-2 text-sm font-semibold text-white bg-green-600 rounded-xl hover:bg-green-700 shadow-sm transition-colors flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                เสร็จสิ้นการเลือกรถทั้งหมด
                {localSelectedIds.size > 0 && (
                  <span className="bg-white/20 px-2 py-0.5 rounded-lg text-xs">
                    {localSelectedIds.size}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
